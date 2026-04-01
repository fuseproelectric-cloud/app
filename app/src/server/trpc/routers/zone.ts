import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

export const zoneRouter = createTRPCRouter({
  byInspection: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      return ctx.db.zone.findMany({
        where: { inspectionId: input },
        include: {
          checkItems: {
            include: { photos: true },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { sortOrder: "asc" },
      });
    }),

  byId: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      return ctx.db.zone.findUnique({
        where: { id: input },
        include: {
          checkItems: {
            include: { photos: true, voiceNotes: true },
            orderBy: { sortOrder: "asc" },
          },
        },
      });
    }),
});
