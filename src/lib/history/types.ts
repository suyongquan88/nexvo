import type { Locale } from "@prisma/client";
import type { RecommendationSession } from "@/lib/recommendation-session";

export type HistoryListItem = {
  id: string;
  question: string;
  locale: Locale;
  answerPreview: string | null;
  model: string | null;
  demo: boolean;
  createdAt: string;
};

export type HistoryListResponse = {
  items: HistoryListItem[];
  nextCursor: string | null;
};

export type HistoryDetailResponse = HistoryListItem & {
  snapshot: RecommendationSession;
};
