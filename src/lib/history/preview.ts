import { ANSWER_PREVIEW_MAX_LENGTH } from "@/lib/history/constants";

export function buildAnswerPreview(answer: string): string {
  const normalized = answer.replace(/\s+/g, " ").trim();
  if (normalized.length <= ANSWER_PREVIEW_MAX_LENGTH) {
    return normalized;
  }
  return `${normalized.slice(0, ANSWER_PREVIEW_MAX_LENGTH).trimEnd()}…`;
}
