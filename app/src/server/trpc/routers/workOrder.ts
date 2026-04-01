import { z } from "zod";
import { createTRPCRouter, protectedProcedure, dispatcherProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";

const workOrderSchema = z.object({
  clientName: z.string().min(1),
  clientEmail: z.string().email().optional().or(z.literal("")),
  clientPhone: z.string().optional(),
  address: z.string().min(1),
  city: z.string().default("Chicago"),
  state: z.string().default("IL"),
  zipCode: z.string().optional(),
  scheduledDate: z.date().optional(),
  notes: z.string().optional(),
});

export const workOrderRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({
      status: z.string().optional(),
      inspectorId: z.string().optional(),
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const role = (ctx.session!.user as { role: string }).role;
      const userId = ctx.session!.user!.id;

      const where: Record<string, unknown> = {};
      if (input.status) where.status = input.status;
      if (input.inspectorId) where.inspectorId = input.inspectorId;
      if (role === "INSPECTOR") where.inspectorId = userId;

      const [items, total] = await Promise.all([
        ctx.db.workOrder.findMany({
          where,
          include: { inspector: { select: { id: true, name: true, email: true } }, houseConfig: true },
          orderBy: { createdAt: "desc" },
          take: input.limit,
          skip: input.offset,
        }),
        ctx.db.workOrder.count({ where }),
      ]);

      return { items, total };
    }),

  byId: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      const order = await ctx.db.workOrder.findUnique({
        where: { id: input },
        include: {
          inspector: { select: { id: true, name: true, email: true, phone: true } },
          houseConfig: true,
          inspection: {
            include: {
              zones: { include: { checkItems: { include: { photos: true } } }, orderBy: { sortOrder: "asc" } },
              estimate: true,
            },
          },
        },
      });
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });
      return order;
    }),

  create: dispatcherProcedure
    .input(workOrderSchema)
    .mutation(async ({ ctx, input }) => {
      return ctx.db.workOrder.create({
        data: {
          ...input,
          clientEmail: input.clientEmail || null,
        },
      });
    }),

  update: dispatcherProcedure
    .input(workOrderSchema.extend({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return ctx.db.workOrder.update({
        where: { id },
        data: { ...data, clientEmail: data.clientEmail || null },
      });
    }),

  assign: dispatcherProcedure
    .input(z.object({ id: z.string(), inspectorId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.workOrder.update({
        where: { id: input.id },
        data: { inspectorId: input.inspectorId, status: "ASSIGNED" },
      });
    }),

  updateStatus: protectedProcedure
    .input(z.object({ id: z.string(), status: z.enum(["NEW", "ASSIGNED", "IN_PROGRESS", "COMPLETED", "UNDER_REVIEW", "SENT_TO_CLIENT"]) }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.workOrder.update({
        where: { id: input.id },
        data: { status: input.status },
      });
    }),

  delete: dispatcherProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      return ctx.db.workOrder.delete({ where: { id: input } });
    }),

  dashboardStats: dispatcherProcedure.query(async ({ ctx }) => {
    const [total, newCount, assignedCount, inProgressCount, completedCount, todayOrders] = await Promise.all([
      ctx.db.workOrder.count(),
      ctx.db.workOrder.count({ where: { status: "NEW" } }),
      ctx.db.workOrder.count({ where: { status: "ASSIGNED" } }),
      ctx.db.workOrder.count({ where: { status: "IN_PROGRESS" } }),
      ctx.db.workOrder.count({ where: { status: "COMPLETED" } }),
      ctx.db.workOrder.findMany({
        where: {
          scheduledDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
        include: { inspector: { select: { name: true } } },
        orderBy: { scheduledDate: "asc" },
      }),
    ]);
    return { total, newCount, assignedCount, inProgressCount, completedCount, todayOrders };
  }),
});
