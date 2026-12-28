import type { ChatRequest, ChatResponse } from "./types";
import { deepseekProvider } from "./providers/deepseek";
import { doubaoProvider } from "./providers/doubao";

export async function chat(prompt: string): Promise<ChatResponse> {
  return route({ prompt });
}

async function route(req: ChatRequest): Promise<ChatResponse> {
  const hasDoubao =
    process.env.DOUBAO_API_KEY &&
    process.env.DOUBAO_BASE_URL &&
    process.env.DOUBAO_MODEL;

  if (req.prompt.length < 300 && hasDoubao) {
    console.log("[AI Router] Doubao");

    return doubaoProvider.chat(req);
  }

  console.log("[AI Router] DeepSeek");

  return deepseekProvider.chat(req);
}
