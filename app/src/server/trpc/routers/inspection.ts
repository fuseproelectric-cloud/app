import { z } from "zod";
import { createTRPCRouter, protectedProcedure, dispatcherProcedure, publicProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import { buildHouseZones } from "@/server/services/houseBuilder";
import { calculateScore } from "@/server/services/scoring";
import { nanoid } from "nanoid";

export const inspectionRouter = createTRPCRouter({
  start: protectedProcedure
    .input(z.object({ workOrderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const workOrder = await ctx.db.workOrder.findUnique({
        where: { id: input.workOrderId },
        include: { houseConfig: true, inspection: true },
      });
      if (!workOrder) throw new TRPCError({ code: "NOT_FOUND" });
      if (workOrder.inspection) return workOrder.inspection;

      const inspection = await ctx.db.inspection.create({
        data: {
          workOrderId: input.workOrderId,
          inspectorId: ctx.session!.user!.id!,
        },
      });

      await ctx.db.workOrder.update({
        where: { id: input.workOrderId },
        data: { status: "IN_PROGRESS" },
      });

      return inspection;
    }),

  buildZones: protectedProcedure
    .input(z.object({ inspectionId: z.string(), workOrderId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const workOrder = await ctx.db.workOrder.findUnique({
        where: { id: input.workOrderId },
        include: { houseConfig: true },
      });
      if (!workOrder?.houseConfig) throw new TRPCError({ code: "BAD_REQUEST", message: "House config required" });

      await ctx.db.zone.deleteMany({ where: { inspectionId: input.inspectionId } });
      const zones = await buildHouseZones(ctx.db, workOrder.houseConfig, input.inspectionId);
      const totalItems = zones.reduce((sum, z) => sum + z.checkItems.length, 0);
      await ctx.db.inspection.update({
        where: { id: input.inspectionId },
        data: { totalItems },
      });

      return zones;
    }),

  byId: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      const inspection = await ctx.db.inspection.findUnique({
        where: { id: input },
        include: {
          zones: {
            include: {
              checkItems: {
                include: { photos: true, voiceNotes: true },
                orderBy: { sortOrder: "asc" },
              },
            },
            orderBy: { sortOrder: "asc" },
          },
          estimate: true,
          workOrder: true,
          inspector: { select: { id: true, name: true, email: true } },
        },
      });
      if (!inspection) throw new TRPCError({ code: "NOT_FOUND" });
      return inspection;
    }),

  byWorkOrder: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      return ctx.db.inspection.findUnique({
        where: { workOrderId: input },
        include: {
          zones: {
            include: { checkItems: { include: { photos: true }, orderBy: { sortOrder: "asc" } } },
            orderBy: { sortOrder: "asc" },
          },
        },
      });
    }),

  complete: protectedProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      const inspection = await ctx.db.inspection.findUnique({
        where: { id: input },
        include: { zones: { include: { checkItems: true } } },
      });
      if (!inspection) throw new TRPCError({ code: "NOT_FOUND" });

      const score = calculateScore(inspection.zones);
      const clientToken = nanoid(32);

      const updated = await ctx.db.inspection.update({
        where: { id: input },
        data: { completedAt: new Date(), clientToken, ...score },
      });

      await ctx.db.workOrder.update({
        where: { id: inspection.workOrderId },
        data: { status: "COMPLETED" },
      });

      return updated;
    }),

  byToken: publicProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      const inspection = await ctx.db.inspection.findUnique({
        where: { clientToken: input },
        include: {
          zones: {
            include: {
              checkItems: { include: { photos: true }, orderBy: { sortOrder: "asc" } },
            },
            orderBy: { sortOrder: "asc" },
          },
          estimate: true,
          workOrder: { select: { clientName: true, address: true, city: true, state: true } },
          inspector: { select: { name: true } },
        },
      });
      if (!inspection) throw new TRPCError({ code: "NOT_FOUND" });
      return inspection;
    }),

  list: dispatcherProcedure
    .input(z.object({ limit: z.number().default(50), offset: z.number().default(0) }))
    .query(async ({ ctx, input }) => {
      const [items, total] = await Promise.all([
        ctx.db.inspection.findMany({
          include: {
            inspector: { select: { name: true } },
            workOrder: true,
          },
          orderBy: { createdAt: "desc" },
          take: input.limit,
          skip: input.offset,
        }),
        ctx.db.inspection.count(),
      ]);
      return { items, total };
    }),

  sendToClient: dispatcherProcedure
    .input(z.object({ inspectionId: z.string(), pdfUrl: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const inspection = await ctx.db.inspection.update({
        where: { id: input.inspectionId },
        data: { pdfUrl: input.pdfUrl, sentToClientAt: new Date() },
        include: { workOrder: true },
      });
      await ctx.db.workOrder.update({
        where: { id: inspection.workOrderId },
        data: { status: "SENT_TO_CLIENT" },
      });
      return inspection;
    }),
});
