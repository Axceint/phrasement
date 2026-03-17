import { GoogleGenerativeAI } from "@google/generative-ai";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { type NextRequest, NextResponse } from "next/server";

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
const RATE_LIMIT_MAX_REQUESTS = Number(
  process.env.RATE_LIMIT_MAX_REQUESTS ?? 20,
);
const RATE_LIMIT_WINDOW_SECONDS = Math.max(
  Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
  1,
);

const upstashRedis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

const upstashRateLimit = upstashRedis
  ? new Ratelimit({
      redis: upstashRedis,
      limiter: Ratelimit.fixedWindow(
        RATE_LIMIT_MAX_REQUESTS,
        `${RATE_LIMIT_WINDOW_SECONDS} s`,
      ),
      prefix: "ratelimit:transform",
      analytics: true,
    })
  : null;

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

async function checkRateLimit(ip: string): Promise<{
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfter: number;
}> {
  const now = Date.now();

  if (upstashRateLimit) {
    try {
      const result = await upstashRateLimit.limit(`transform:${ip}`);
      const resetAt =
        result.reset > 0 ? result.reset : now + RATE_LIMIT_WINDOW_MS;

      return {
        allowed: result.success,
        remaining: Math.max(result.remaining, 0),
        resetAt,
        retryAfter: Math.max(Math.ceil((resetAt - now) / 1000), 1),
      };
    } catch (error) {
      console.error("Upstash rate limit failed, using memory fallback:", error);
    }
  }

  for (const [storedIp, entry] of rateLimitStore.entries()) {
    if (now - entry.windowStart >= RATE_LIMIT_WINDOW_MS) {
      rateLimitStore.delete(storedIp);
    }
  }

  const existing = rateLimitStore.get(ip);

  if (!existing || now - existing.windowStart >= RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, { count: 1, windowStart: now });
    const resetAt = now + RATE_LIMIT_WINDOW_MS;
    return {
      allowed: true,
      remaining: Math.max(RATE_LIMIT_MAX_REQUESTS - 1, 0),
      resetAt,
      retryAfter: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
    };
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    const resetAt = existing.windowStart + RATE_LIMIT_WINDOW_MS;
    return {
      allowed: false,
      remaining: 0,
      resetAt,
      retryAfter: Math.max(Math.ceil((resetAt - now) / 1000), 1),
    };
  }

  existing.count += 1;
  const resetAt = existing.windowStart + RATE_LIMIT_WINDOW_MS;

  return {
    allowed: true,
    remaining: Math.max(RATE_LIMIT_MAX_REQUESTS - existing.count, 0),
    resetAt,
    retryAfter: Math.max(Math.ceil((resetAt - now) / 1000), 1),
  };
}

function getRateLimitHeaders(rateLimit: {
  remaining: number;
  resetAt: number;
}): HeadersInit {
  return {
    "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
    "X-RateLimit-Remaining": String(rateLimit.remaining),
    "X-RateLimit-Reset": String(Math.floor(rateLimit.resetAt / 1000)),
  };
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rateLimit = await checkRateLimit(clientIp);
  const rateLimitHeaders = getRateLimitHeaders(rateLimit);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please try again later.",
        retryAfter: rateLimit.retryAfter,
      },
      {
        status: 429,
        headers: {
          ...rateLimitHeaders,
          "Retry-After": String(rateLimit.retryAfter),
        },
      },
    );
  }

  try {
    const { text, instruction } = await request.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required and must be a string" },
        { status: 400, headers: rateLimitHeaders },
      );
    }

    if (!instruction || typeof instruction !== "string") {
      return NextResponse.json(
        { error: "Instruction is required and must be a string" },
        { status: 400, headers: rateLimitHeaders },
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is not configured" },
        { status: 500, headers: rateLimitHeaders },
      );
    }

    // Use Gemini 2.5 Flash model
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `You are a text transformation assistant. Follow the instruction exactly and transform the provided text accordingly.

INSTRUCTION: ${instruction}

TEXT TO TRANSFORM:
${text}

IMPORTANT RULES:
1. Return ONLY the transformed text
2. Do not include any explanations, notes, or meta-commentary
3. Do not wrap the response in quotes or any formatting markers
4. Preserve the general formatting structure (paragraphs, line breaks) unless the instruction specifically asks to change it
5. Apply the transformation literally and completely

TRANSFORMED TEXT:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const transformedText = response.text().trim();

    return NextResponse.json(
      {
        success: true,
        transformedText,
      },
      { headers: rateLimitHeaders },
    );
  } catch (error) {
    console.error("Transform API error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      {
        error: "Failed to transform text",
        details: errorMessage,
      },
      { status: 500, headers: rateLimitHeaders },
    );
  }
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
