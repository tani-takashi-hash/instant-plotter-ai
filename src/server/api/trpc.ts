import { initTRPC, TRPCError } from "@trpc/server"
import { ZodError } from "zod"

/** tRPCコンテキスト（将来的にセッション・DBクライアントを追加） */
export type TRPCContext = Record<string, never>

export function createTRPCContext(): TRPCContext {
  return {}
}

const t = initTRPC.context<TRPCContext>().create({
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    }
  },
})

export const router = t.router
export const publicProcedure = t.procedure

export { TRPCError }
