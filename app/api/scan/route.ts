import { NextRequest, NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { askAI } from "@/lib/ai";
import { generateBuyerQuestions } from "@/lib/prompts";
import {
  detectMention,
  calculateScore,
  calculateShareOfVoice,
  type QuestionResult,
} from "@/lib/scoring";
import { saveScan } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { businessName, industry, competitors = [] } = body as {
      businessName: string;
      industry: string;
      competitors: string[];
    };

    if (!businessName || !industry) {
      return NextResponse.json(
        { error: "Business name and industry are required" },
        { status: 400 }
      );
    }

    const questions = generateBuyerQuestions(businessName, industry);

    const results: QuestionResult[] = await Promise.all(
      questions.map(async (question) => {
        const prompt = `${question} Please list specific tools, platforms, or companies by name.`;
        const aiResponse = await askAI(prompt);
        const { mentioned, position } = detectMention(aiResponse, businessName);

        const competitorsMentioned = competitors.filter((c: string) =>
          aiResponse.toLowerCase().includes(c.toLowerCase())
        );

        return { question, aiResponse, mentioned, position, competitorsMentioned };
      })
    );

    const score = calculateScore(results);
    const shareOfVoice = calculateShareOfVoice(results, businessName, competitors);

    const visible = results.filter((r) => r.mentioned).length;
    const invisible = results.length - visible;
    const positions = results
      .filter((r) => r.position !== null)
      .map((r) => r.position!);
    const avgPosition =
      positions.length > 0
        ? Math.round((positions.reduce((a, b) => a + b, 0) / positions.length) * 10) / 10
        : null;

    const scanResult = {
      businessName,
      industry,
      competitors,
      score,
      shareOfVoice,
      questions: results,
      summary: { visible, invisible, avgPosition },
    };

    const id = uuid();
    await saveScan(id, scanResult);

    return NextResponse.json({ id, ...scanResult });
  } catch (err) {
    console.error("Scan error:", err);
    return NextResponse.json(
      { error: "Scan failed. Please try again." },
      { status: 500 }
    );
  }
}
