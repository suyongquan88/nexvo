import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import { MAX_HISTORY_PER_SESSION } from "@/lib/history/constants";
import {
  clearSearchHistoryForSession,
  createSearchHistoryEntry,
  getSearchHistoryForSession,
  listSearchHistory,
} from "@/lib/history/repository";
import { createVisitorSession } from "@/lib/session/repository";

async function clearAll() {
  await prisma.favorite.deleteMany();
  await prisma.searchHistory.deleteMany();
  await prisma.recommendationSnapshot.deleteMany();
  await prisma.visitorSession.deleteMany();
}

describe("history repository", () => {
  beforeEach(async () => {
    await clearAll();
  });

  it("creates snapshot and search history together", async () => {
    const session = await createVisitorSession("en");

    const { history, recommendation } = await createSearchHistoryEntry({
      sessionId: session.id,
      question: "Best standing desk?",
      answer: "## 1. Flexispot E5\nSummary: Solid pick.",
      locale: "en",
      model: "deepseek-chat",
    });

    expect(history.question).toBe("Best standing desk?");
    expect(recommendation.question).toBe("Best standing desk?");

    const detail = await getSearchHistoryForSession(session.id, history.id);
    expect(detail?.snapshot.products.length).toBeGreaterThan(0);

    const list = await listSearchHistory(session.id);
    expect(list.items).toHaveLength(1);
  });

  it("trims history beyond MAX_HISTORY_PER_SESSION", async () => {
    const session = await createVisitorSession();

    for (let i = 0; i < MAX_HISTORY_PER_SESSION + 3; i += 1) {
      await createSearchHistoryEntry({
        sessionId: session.id,
        question: `Question ${i}`,
        answer: `Answer ${i}`,
        locale: "en",
      });
    }

    const list = await listSearchHistory(session.id, { limit: 100 });
    expect(list.items).toHaveLength(MAX_HISTORY_PER_SESSION);
  });

  it("clears all history for a session", async () => {
    const session = await createVisitorSession();

    await createSearchHistoryEntry({
      sessionId: session.id,
      question: "Q1",
      answer: "A1",
      locale: "en",
    });

    const deleted = await clearSearchHistoryForSession(session.id);
    expect(deleted).toBe(1);

    const list = await listSearchHistory(session.id);
    expect(list.items).toHaveLength(0);
  });
});
