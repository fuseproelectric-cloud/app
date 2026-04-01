import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

const lineItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().min(0),
  unitPrice: z.number().min(0),
  total: z.number().min(0),
});

export const estimateRouter = createTRPCRouter({
  upsert: protectedProcedure
    .input(z.object({
      inspectionId: z.string(),
      lineItems: z.array(lineItemSchema),
      totalAmount: z.number().min(0),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.estimate.upsert({
        where: { inspectionId: input.inspectionId },
        create: input,
        update: { lineItems: input.lineItems, totalAmount: input.totalAmount },
      });
    }),

  byInspection: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
      return ctx.db.estimate.findUnique({ where: { inspectionId: input } });
    }),
});
