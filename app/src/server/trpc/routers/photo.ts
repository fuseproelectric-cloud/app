import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const photoRouter = createTRPCRouter({
  add: protectedProcedure
    .input(z.object({
      checkItemId: z.string(),
      fileUrl: z.string(),
      thumbnailUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.photo.create({ data: input });
    }),

  delete: protectedProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      return ctx.db.photo.delete({ where: { id: input } });
    }),

  byCheckItem: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      return ctx.db.photo.findMany({ where: { checkItemId: input }, orderBy: { takenAt: "asc" } });
    }),
});
