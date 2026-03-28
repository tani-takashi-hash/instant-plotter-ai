import { router } from "@/server/api/trpc"
import { simulateRouter } from "@/server/api/routers/simulate"

export const appRouter = router({
  simulate: simulateRouter,
})

export type AppRouter = typeof appRouter
