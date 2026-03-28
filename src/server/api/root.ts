import { router } from "@/server/api/trpc";
import { simulateRouter } from "@/server/api/routers/simulate";
import { zoningRouter } from "@/server/api/routers/zoning";

export const appRouter = router({
  simulate: simulateRouter,
  zoning: zoningRouter,
});

export type AppRouter = typeof appRouter;
