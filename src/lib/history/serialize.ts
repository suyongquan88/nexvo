import type { SearchHistory } from "@prisma/client";
import type { HistoryListItem } from "@/lib/history/types";

export function toHistoryListItem(record: SearchHistory): HistoryListItem {
  return {
    id: record.id,
    question: record.question,
    locale: record.locale,
    answerPreview: record.answerPreview,
    model: record.model,
    demo: record.demo,
    createdAt: record.createdAt.toISOString(),
  };
}
