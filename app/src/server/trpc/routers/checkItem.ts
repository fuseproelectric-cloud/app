import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const checkItemRouter = createTRPCRouter({
  updateStatus: protectedProcedure
    .input(z.object({
      id: z.string(),
      status: z.enum(["PASS", "FAIL", "REPAIR", "NA", "UNCHECKED"]),
      comment: z.string().optional(),
      priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional().nullable(),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.checkItem.update({
        where: { id: input.id },
        data: {
          status: input.status,
          comment: input.comment,
          priority: input.priority,
          checkedAt: input.status !== "UNCHECKED" ? new Date() : null,
          updatedAt: new Date(),
        },
        include: { photos: true },
      });
    }),

  updateComment: protectedProcedure
    .input(z.object({ id: z.string(), comment: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.checkItem.update({
        where: { id: input.id },
        data: { comment: input.comment },
      });
    }),

  addCustom: protectedProcedure
    .input(z.object({
      zoneId: z.string(),
      title: z.string().min(1),
      description: z.string().optional(),
      necReference: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const lastItem = await ctx.db.checkItem.findFirst({
        where: { zoneId: input.zoneId },
        orderBy: { sortOrder: "desc" },
      });
      return ctx.db.checkItem.create({
        data: {
          ...input,
          isCustom: true,
          sortOrder: (lastItem?.sortOrder ?? 0) + 1,
        },
      });
    }),

  byZone: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      return ctx.db.checkItem.findMany({
        where: { zoneId: input },
        include: { photos: true, voiceNotes: true },
        orderBy: { sortOrder: "asc" },
      });
    }),

  syncBatch: protectedProcedure
    .input(z.array(z.object({
      id: z.string(),
      status: z.enum(["PASS", "FAIL", "REPAIR", "NA", "UNCHECKED"]),
      comment: z.string().optional().nullable(),
      priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional().nullable(),
      checkedAt: z.string().optional(),
    })))
    .mutation(async ({ ctx, input }) => {
      const updates = input.map((item) =>
        ctx.db.checkItem.update({
          where: { id: item.id },
          data: {
            status: item.status,
            comment: item.comment,
            priority: item.priority,
            checkedAt: item.checkedAt ? new Date(item.checkedAt) : null,
          },
        })
      );
      return Promise.all(updates);
    }),
});
