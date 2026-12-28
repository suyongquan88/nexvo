import OpenAI from "openai";
import { NextResponse } from "next/server";
import { chat } from "@/lib/ai";
import { generateDemoAnswer, shouldFallbackToDemo } from "@/lib/demo-answer";
import { createSearchHistoryEntry } from "@/lib/history/repository";
import { mapOpenAiError } from "@/lib/openai-errors";
import { ensureSessionFromRequest } from "@/lib/session/ensure-session";
import { isLocale } from "@/lib/session/serialize";
import { buildSessionCookie } from "@/lib/session/cookie";
import type { Locale } from "@prisma/client";

const MAX_QUESTION_LENGTH = 4000;

type ChatSuccessBody = {
  answer: string;
  model: string;
  provider: string;
  demo?: boolean;
  historyId?: string;
};
type ChatErrorBody = { error: string; code?: string };

function jsonResponse(body: ChatErrorBody, status: number): Response {
  return Response.json(body, { status });
}

function chatSuccessResponse(
  body: ChatSuccessBody,
  options?: { setCookie?: boolean; token?: string }
): NextResponse<ChatSuccessBody> {
  const response = NextResponse.json(body);

  if (options?.setCookie && options.token) {
    response.cookies.set(buildSessionCookie(options.token));
  }

  return response;
}

function logApiError(context: string, error: unknown): void {
  if (error instanceof OpenAI.APIError) {
    console.error(`[NEXVO API] ${context}`, {
      status: error.status,
      message: error.message,
      code: error.code,
      type: error.type,
      requestId: error.requestID,
    });
    return;
  }

  console.error(`[NEXVO API] ${context}`, error);
}

function resolveRequestLocale(
  sessionLocale: Locale,
  body: Record<string, unknown>
): Locale {
  const raw = body.locale;
  return isLocale(raw) ? raw : sessionLocale;
}

async function persistHistorySafely(input: {
  sessionId: string;
  question: string;
  answer: string;
  locale: Locale;
  model: string;
  demo: boolean;
}): Promise<string | undefined> {
  try {
    const { history } = await createSearchHistoryEntry(input);
    return history.id;
  } catch (error) {
    logApiError("Failed to persist search history", error);
    return undefined;
  }
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch (error) {
    logApiError("Invalid JSON body", error);
    return jsonResponse({ error: "Invalid JSON body." }, 400);
  }

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ error: "Request body must be a JSON object." }, 400);
  }

  const record = body as Record<string, unknown>;
  const question = record.question;

  if (typeof question !== "string") {
    return jsonResponse({ error: "Question is required." }, 400);
  }

  const trimmed = question.trim();

  if (trimmed.length === 0) {
    return jsonResponse({ error: "Question cannot be empty." }, 400);
  }

  if (trimmed.length > MAX_QUESTION_LENGTH) {
    return jsonResponse(
      { error: `Question must be at most ${MAX_QUESTION_LENGTH} characters.` },
      400
    );
  }

  const { session, token, isNew } = await ensureSessionFromRequest(req, {
    locale: isLocale(record.locale) ? record.locale : undefined,
  });

  const locale = resolveRequestLocale(session.locale, record);

  try {
    const result = await chat(trimmed);
    const historyId = await persistHistorySafely({
      sessionId: session.id,
      question: trimmed,
      answer: result.content,
      locale,
      model: result.model,
      demo: false,
    });

    return chatSuccessResponse(
      {
        answer: result.content,
        model: result.model,
        provider: result.provider,
        historyId,
      },
      isNew ? { setCookie: true, token } : undefined
    );
  } catch (error) {
    logApiError("AI request failed", error);

    if (shouldFallbackToDemo(error)) {
      console.warn(
        "[NEXVO API] Using demo fallback (quota unavailable or NEXVO_DEMO_MODE=true)"
      );
      const answer = generateDemoAnswer(trimmed);
      const historyId = await persistHistorySafely({
        sessionId: session.id,
        question: trimmed,
        answer,
        locale,
        model: "demo",
        demo: true,
      });

      return chatSuccessResponse(
        {
          answer,
          model: "demo",
          provider: "demo",
          demo: true,
          historyId,
        },
        isNew ? { setCookie: true, token } : undefined
      );
    }

    if (error instanceof Error && error.message === "empty_completion") {
      return jsonResponse(
        { error: "No answer was generated. Please try again." },
        502
      );
    }

    if (error instanceof OpenAI.APIError) {
      const { status, body: errorBody } = mapOpenAiError(error);
      return jsonResponse(errorBody, status);
    }

    return jsonResponse(
      { error: "An unexpected error occurred. Please try again." },
      500
    );
  }
}
