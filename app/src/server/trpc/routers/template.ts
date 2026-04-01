import { z } from "zod";
import { createTRPCRouter, dispatcherProcedure, protectedProcedure } from "../trpc";

export const templateRouter = createTRPCRouter({
  list: protectedProcedure.query(({ ctx }) => {
    return ctx.db.roomTemplate.findMany({ orderBy: { displayName: "asc" } });
  }),

  byType: protectedProcedure
    .input(z.string())
    .query(({ ctx, input }) => {
      return ctx.db.roomTemplate.findUnique({ where: { roomType: input } });
    }),

  update: dispatcherProcedure
    .input(z.object({
      roomType: z.string(),
      checkItems: z.array(z.object({
        title: z.string(),
        necReference: z.string().optional(),
        sinceCode: z.string().optional(),
        sectionName: z.string().optional(),
        sortOrder: z.number(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.roomTemplate.update({
        where: { roomType: input.roomType },
        data: { checkItems: input.checkItems },
      });
    }),
});
