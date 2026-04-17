import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

const client = new Anthropic();

export async function POST(request: NextRequest): Promise<NextResponse> {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const { allowed, remaining, resetAt } = checkRateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Max 20 requests per hour." },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": "20",
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(Math.ceil(resetAt / 1000)),
          "Retry-After": String(Math.ceil((resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  try {
    const { type, content } = (await request.json()) as { type: "csv" | "pdf"; content: string };

    const extractPrompt =
      "Extract all financial data as JSON only. No markdown. Use plain numbers with no formatting. " +
      "Include any of these keys if found: total_assets, total_liabilities, total_equity, " +
      "current_assets, current_liabilities, net_income, revenue, operating_income, long_term_debt, " +
      "cash_and_equivalents, cogs, interest_expense, accounts_receivable, inventory, shares_outstanding";

    let messages: Anthropic.MessageParam[];

    if (type === "csv") {
      messages = [
        {
          role: "user",
          content: `${extractPrompt}\n\nCSV:\n${content.slice(0, 8000)}`,
        },
      ];
    } else {
      messages = [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: { type: "base64", media_type: "application/pdf", data: content },
            },
            { type: "text", text: extractPrompt },
          ],
        },
      ];
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      messages,
    });

    const text =
      response.content.find((b): b is Anthropic.TextBlock => b.type === "text")?.text ?? "{}";
    const metrics = JSON.parse(text.replace(/```json|```/g, "").trim());

    return NextResponse.json(
      { metrics },
      {
        headers: {
          "X-RateLimit-Limit": "20",
          "X-RateLimit-Remaining": String(remaining),
          "X-RateLimit-Reset": String(Math.ceil(resetAt / 1000)),
        },
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Parse failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
