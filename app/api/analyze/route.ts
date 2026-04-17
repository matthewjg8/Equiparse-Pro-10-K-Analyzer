import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { METRICS } from "@/lib/constants";
import { fmtVal } from "@/lib/utils";
import type { FinancialRecord } from "@/lib/types";

export const maxDuration = 60;

const client = new Anthropic();

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { record, industry } = (await request.json()) as {
      record: FinancialRecord;
      industry: string;
    };

    const snap = Object.entries(METRICS)
      .filter(([k]) => record[k] != null)
      .map(([k, d]) => `${d.label}: ${fmtVal(record[k], d.unit)}`)
      .join(", ");

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content:
            `You are a senior equity research analyst. Write a concise, professional financial ` +
            `health assessment for ${record.company_name} (${industry} sector).\n\n` +
            `Metrics: ${snap}\n\n` +
            `Write 3-4 paragraphs covering: (1) overall financial health and key strengths, ` +
            `(2) risk areas and concerns, (3) comparison to ${industry} sector norms, ` +
            `(4) one specific actionable recommendation. Be precise, cite specific numbers, ` +
            `use professional finance language. No bullet points — pure prose.`,
        },
      ],
    });

    const text =
      response.content[0]?.type === "text"
        ? response.content[0].text
        : "Unable to generate analysis.";

    return NextResponse.json({ text });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
