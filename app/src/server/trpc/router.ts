import { createTRPCRouter } from "./trpc";
import { authRouter } from "./routers/auth";
import { workOrderRouter } from "./routers/workOrder";
import { inspectionRouter } from "./routers/inspection";
import { zoneRouter } from "./routers/zone";
import { checkItemRouter } from "./routers/checkItem";
import { photoRouter } from "./routers/photo";
import { estimateRouter } from "./routers/estimate";
import { templateRouter } from "./routers/template";

export const appRouter = createTRPCRouter({
  auth: authRouter,
  workOrder: workOrderRouter,
  inspection: inspectionRouter,
  zone: zoneRouter,
  checkItem: checkItemRouter,
  photo: photoRouter,
  estimate: estimateRouter,
  template: templateRouter,
});

export type AppRouter = typeof appRouter;
