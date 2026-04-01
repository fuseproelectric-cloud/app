import { z } from "zod";
import { createTRPCRouter, protectedProcedure, dispatcherProcedure } from "../trpc";
import bcrypt from "bcryptjs";
import { TRPCError } from "@trpc/server";

export const authRouter = createTRPCRouter({
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.db.user.findUnique({
      where: { id: ctx.session!.user!.id! },
      select: { id: true, email: true, name: true, phone: true, role: true, isActive: true },
    });
  }),

  inspectors: dispatcherProcedure.query(({ ctx }) => {
    return ctx.db.user.findMany({
      where: { role: "INSPECTOR", isActive: true },
      select: { id: true, name: true, email: true, phone: true },
      orderBy: { name: "asc" },
    });
  }),

  allUsers: dispatcherProcedure.query(({ ctx }) => {
    return ctx.db.user.findMany({
      select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
      orderBy: { name: "asc" },
    });
  }),

  createUser: dispatcherProcedure
    .input(z.object({
      email: z.string().email(),
      name: z.string().min(1),
      phone: z.string().optional(),
      role: z.enum(["ADMIN", "DISPATCHER", "INSPECTOR"]),
      password: z.string().min(8),
    }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.user.findUnique({ where: { email: input.email } });
      if (existing) throw new TRPCError({ code: "CONFLICT", message: "Email already in use" });

      const passwordHash = await bcrypt.hash(input.password, 12);
      return ctx.db.user.create({
        data: { ...input, passwordHash },
        select: { id: true, email: true, name: true, role: true },
      });
    }),

  updateUser: dispatcherProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().min(1).optional(),
      phone: z.string().optional(),
      isActive: z.boolean().optional(),
      password: z.string().min(8).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, password, ...data } = input;
      const updateData: Record<string, unknown> = { ...data };
      if (password) updateData.passwordHash = await bcrypt.hash(password, 12);
      return ctx.db.user.update({ where: { id }, data: updateData });
    }),

  houseConfig: protectedProcedure
    .input(z.object({
      workOrderId: z.string(),
      homeType: z.string(),
      floors: z.number().int().min(1).max(4),
      hasBasement: z.string(),
      hasAttic: z.string(),
      hasGarage: z.string(),
      yearBuilt: z.number().int().optional().nullable(),
      serviceAmps: z.number().int(),
      knownIssues: z.string().optional(),
      codeYear: z.string(),
      roomConfig: z.array(z.object({
        floor: z.number(),
        rooms: z.array(z.object({ type: z.string(), count: z.number(), label: z.string() })),
      })),
      mainPanelLocation: z.string(),
      subPanelCount: z.number().int(),
      hvacType: z.string(),
      hasOutdoorElectrical: z.boolean(),
      hasSumpPump: z.boolean(),
      hasEvCharger: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { workOrderId, ...data } = input;
      return ctx.db.houseConfig.upsert({
        where: { workOrderId },
        create: { workOrderId, ...data },
        update: data,
      });
    }),
});
