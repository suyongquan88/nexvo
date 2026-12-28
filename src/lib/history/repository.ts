import type { Locale, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_HISTORY_PAGE_SIZE,
  MAX_HISTORY_PER_SESSION,
  SNAPSHOT_SCHEMA_VERSION,
} from "@/lib/history/constants";
import { buildAnswerPreview } from "@/lib/history/preview";
import { toHistoryListItem } from "@/lib/history/serialize";
import type { HistoryListItem } from "@/lib/history/types";
import {
  buildRecommendationSession,
  type RecommendationSession,
} from "@/lib/recommendation-session";

export type CreateHistoryInput = {
  sessionId: string;
  question: string;
  answer: string;
  locale: Locale;
  model?: string;
  demo?: boolean;
};

export async function createSearchHistoryEntry(input: CreateHistoryInput) {
  const recommendation = buildRecommendationSession(
    input.question,
    input.answer,
    input.demo ?? false
  );

  const record = await prisma.$transaction(async (tx) => {
    const snapshot = await tx.recommendationSnapshot.create({
      data: {
        schemaVersion: SNAPSHOT_SCHEMA_VERSION,
        payload: recommendation as unknown as Prisma.InputJsonValue,
      },
    });

    const history = await tx.searchHistory.create({
      data: {
        sessionId: input.sessionId,
        snapshotId: snapshot.id,
        question: input.question,
        locale: input.locale,
        answerPreview: buildAnswerPreview(input.answer),
        model: input.model,
        demo: input.demo ?? false,
      },
    });

    const overflow = await tx.searchHistory.findMany({
      where: { sessionId: input.sessionId },
      orderBy: { createdAt: "desc" },
      skip: MAX_HISTORY_PER_SESSION,
      select: { id: true, snapshotId: true },
    });

    if (overflow.length > 0) {
      await tx.searchHistory.deleteMany({
        where: { id: { in: overflow.map((row) => row.id) } },
      });
      await tx.recommendationSnapshot.deleteMany({
        where: { id: { in: overflow.map((row) => row.snapshotId) } },
      });
    }

    return history;
  });

  return { history: record, recommendation };
}

export async function listSearchHistory(
  sessionId: string,
  options?: { limit?: number; cursor?: string }
): Promise<{ items: HistoryListItem[]; nextCursor: string | null }> {
  const limit = Math.min(options?.limit ?? DEFAULT_HISTORY_PAGE_SIZE, 50);

  const rows = await prisma.searchHistory.findMany({
    where: { sessionId },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(options?.cursor
      ? {
          cursor: { id: options.cursor },
          skip: 1,
        }
      : {}),
  });

  const hasMore = rows.length > limit;
  const items = (hasMore ? rows.slice(0, limit) : rows).map(toHistoryListItem);

  return {
    items,
    nextCursor: hasMore ? items[items.length - 1]!.id : null,
  };
}

export async function getSearchHistoryForSession(
  sessionId: string,
  historyId: string
): Promise<{ item: HistoryListItem; snapshot: RecommendationSession } | null> {
  const row = await prisma.searchHistory.findFirst({
    where: { id: historyId, sessionId },
    include: { snapshot: true },
  });

  if (!row) return null;

  return {
    item: toHistoryListItem(row),
    snapshot: row.snapshot.payload as unknown as RecommendationSession,
  };
}

export async function deleteSearchHistoryForSession(
  sessionId: string,
  historyId: string
): Promise<boolean> {
  const row = await prisma.searchHistory.findFirst({
    where: { id: historyId, sessionId },
    select: { id: true, snapshotId: true },
  });

  if (!row) return false;

  await prisma.$transaction([
    prisma.searchHistory.delete({ where: { id: row.id } }),
    prisma.recommendationSnapshot.delete({ where: { id: row.snapshotId } }),
  ]);

  return true;
}

export async function clearSearchHistoryForSession(sessionId: string): Promise<number> {
  const rows = await prisma.searchHistory.findMany({
    where: { sessionId },
    select: { id: true, snapshotId: true },
  });

  if (rows.length === 0) return 0;

  await prisma.$transaction([
    prisma.searchHistory.deleteMany({ where: { sessionId } }),
    prisma.recommendationSnapshot.deleteMany({
      where: { id: { in: rows.map((row) => row.snapshotId) } },
    }),
  ]);

  return rows.length;
}
