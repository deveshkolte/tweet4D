import { NextRequest, NextResponse } from "next/server";
import { LRUCache } from "lru-cache";
import { callOpenRouter, DEFAULT_MODEL } from "@/lib/openrouter";
import {
  buildTweetPrompt,
  buildReplyPrompt,
  buildReplyBackPrompt,
  buildThreadPrompt,
  buildAnalyzePrompt,
  buildGrowthPlanPrompt,
  formatPersona,
  DEFAULT_PERSONA,
  REPLY_INTENTS,
  type Persona,
} from "@/lib/prompts";

export const runtime = "nodejs";

// Rate limiter: max 10 requests per IP per minute
const rateLimit = new LRUCache<string, number[]>({
  max: 500,
  ttl: 60 * 1000,
});

function getRateLimitResult(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 10;

  const timestamps = rateLimit.get(ip) || [];
  const recent = timestamps.filter((t) => now - t < windowMs);

  if (recent.length >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  recent.push(now);
  rateLimit.set(ip, recent);
  return { allowed: true, remaining: maxRequests - recent.length };
}

interface Body {
  mode: "tweet" | "reply" | "replyback" | "thread" | "analyze" | "plan";
  input?: string;
  intent?: string;
  hook?: string;
  minutes?: string;
  theirReply?: string;
  persona?: Persona;
  model?: string;
  userApiKey?: string;
}

export async function POST(req: NextRequest) {
  // Rate limit check
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const { allowed, remaining } = getRateLimitResult(ip);

  if (!allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment before trying again." },
      { status: 429 }
    );
  }

  // Content-Type validation
  const contentType = req.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    return NextResponse.json(
      { error: "Content-Type must be application/json" },
      { status: 415 }
    );
  }

  try {
    let body: Body;
    try {
      body = (await req.json()) as Body;
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON in request body." },
        { status: 400 }
      );
    }

    const userApiKey = body.userApiKey;

    if (!process.env.OPENROUTER_API_KEY && !userApiKey) {
      return NextResponse.json(
        {
          error:
            "No API key found. Add your OpenRouter key in the settings panel or set OPENROUTER_API_KEY in .env.local.",
        },
        { status: 500 }
      );
    }

    const persona = body.persona || DEFAULT_PERSONA;
    const personaStr = formatPersona(persona);
    const model = body.model || DEFAULT_MODEL;

    const hook = body.hook || "auto";
    const intent = body.intent && REPLY_INTENTS[body.intent] ? body.intent : "add_insight";
    const minutes = body.minutes || "30";

    if (body.mode !== "plan" && !body.input?.trim()) {
      return NextResponse.json(
        { error: "Please enter some input first." },
        { status: 400 }
      );
    }

    let prompt: string;
    switch (body.mode) {
      case "tweet":
        prompt = buildTweetPrompt(body.input!.trim(), hook);
        break;
      case "reply":
        prompt = buildReplyPrompt(body.input!.trim(), intent);
        break;
      case "replyback":
        prompt = buildReplyBackPrompt(
          body.input!.trim(),
          body.theirReply?.trim() || ""
        );
        break;
      case "thread":
        prompt = buildThreadPrompt(body.input!.trim());
        break;
      case "analyze":
        prompt = buildAnalyzePrompt(body.input!.trim());
        break;
      case "plan":
        prompt = buildGrowthPlanPrompt(minutes, personaStr);
        break;
      default:
        return NextResponse.json(
          { error: "Unsupported generation mode." },
          { status: 400 }
        );
    }

    const raw = await callOpenRouter(
      [{ role: "user", content: prompt }],
      model,
      userApiKey
    );
    return NextResponse.json({ result: raw });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
