import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ZoningFetchResult, ZoningType } from "@/types/simulation";

const ZONING_NAME_MAP: Record<string, ZoningType> = {
  第一種低層住居専用地域: "first_low_rise",
  第二種低層住居専用地域: "second_low_rise",
  第一種中高層住居専用地域: "first_mid_high_rise",
  第二種中高層住居専用地域: "second_mid_high_rise",
  第一種住居地域: "first_residential",
  第二種住居地域: "second_residential",
  準住居地域: "quasi_residential",
  近隣商業地域: "neighborhood_commercial",
  商業地域: "commercial",
  準工業地域: "quasi_industrial",
  工業地域: "industrial",
  工業専用地域: "exclusive_industrial",
};

interface GeminiRawResponse {
  用途地域?: string | null;
  指定建蔽率?: number | null;
  指定容積率?: number | null;
  駐車場付置義務?: number | null;
  最低住戸面積制限?: number | null;
  緑化義務率?: number | null;
}

function extractJson(text: string): string {
  // markdownコードブロックを除去
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlock) return codeBlock[1].trim();
  // {}で囲まれた最初のオブジェクトを抽出
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) return jsonMatch[0];
  return text.trim();
}

function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function fetchZoningByAddress(
  prefecture: string,
  city: string,
  streetAddress: string,
): Promise<ZoningFetchResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const address = [prefecture, city, streetAddress].filter(Boolean).join("");
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `${address}の以下の情報をJSON形式で返してください：
- 用途地域
- 指定建蔽率（%）
- 指定容積率（%）
- 駐車場付置義務（戸数に対する割合%）
- 最低住戸面積制限（㎡）※ワンルーム条例等
- 緑化義務率（%）
必ず数値のみJSONで返してください。不明な場合はnullを返してください。

例：
{
  "用途地域": "第一種中高層住居専用地域",
  "指定建蔽率": 60,
  "指定容積率": 200,
  "駐車場付置義務": 100,
  "最低住戸面積制限": 25,
  "緑化義務率": 10
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const jsonStr = extractJson(text);
  const raw = JSON.parse(jsonStr) as GeminiRawResponse;

  const zoningName = typeof raw["用途地域"] === "string" ? raw["用途地域"] : null;
  const zoningType = zoningName ? (ZONING_NAME_MAP[zoningName] ?? null) : null;

  return {
    zoningType,
    buildingCoverageRatio: parseNumber(raw["指定建蔽率"]),
    floorAreaRatio: parseNumber(raw["指定容積率"]),
    parkingObligationRate: parseNumber(raw["駐車場付置義務"]),
    minUnitArea: parseNumber(raw["最低住戸面積制限"]),
    greenRatio: parseNumber(raw["緑化義務率"]),
    source: "gemini",
  };
}
