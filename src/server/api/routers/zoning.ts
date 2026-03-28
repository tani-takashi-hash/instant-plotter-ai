import { z } from "zod";
import { router, publicProcedure } from "@/server/api/trpc";
import { fetchZoningByAddress } from "@/lib/regulatory/geminiZoningFetcher";
import { findMunicipalityRegulation } from "@/lib/data/municipalityRegulations";
import { TRPCError } from "@trpc/server";

export const zoningRouter = router({
  fetchByAddress: publicProcedure
    .input(
      z.object({
        prefecture: z.string().min(1),
        city: z.string().min(1),
        streetAddress: z.string(),
      }),
    )
    .mutation(async ({ input }) => {
      // 1. Gemini API で取得を試みる
      try {
        const geminiResult = await fetchZoningByAddress(
          input.prefecture,
          input.city,
          input.streetAddress,
        );
        // 最低限 zoningType が取得できた場合のみ Gemini 結果を使用
        if (geminiResult.zoningType !== null) {
          return geminiResult;
        }
      } catch {
        // Gemini 失敗時は静的データにフォールバック（エラーは伝播しない）
      }

      // 2. 静的データにフォールバック
      const staticResult = findMunicipalityRegulation(
        input.prefecture,
        input.city,
      );
      if (staticResult) {
        return staticResult;
      }

      // 3. 静的データも無い場合は null を返してクライアントに手入力を促す
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "該当する条例データが見つかりませんでした",
      });
    }),
});
