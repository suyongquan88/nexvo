import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import {
  createFavorite,
  deleteFavoriteByKeyword,
  listFavorites,
} from "@/lib/favorites/repository";
import { createVisitorSession } from "@/lib/session/repository";

async function clearAll() {
  await prisma.favorite.deleteMany();
  await prisma.searchHistory.deleteMany();
  await prisma.recommendationSnapshot.deleteMany();
  await prisma.visitorSession.deleteMany();
}

describe("favorites repository", () => {
  beforeEach(async () => {
    await clearAll();
  });

  it("creates and lists favorites", async () => {
    const session = await createVisitorSession();

    await createFavorite(session.id, {
      productName: "Flexispot E5",
      searchKeyword: "Flexispot E5",
      price: "~$399",
      trustScore: 82,
      rank: 1,
    });

    const items = await listFavorites(session.id);
    expect(items).toHaveLength(1);
    expect(items[0]!.productName).toBe("Flexispot E5");
  });

  it("upserts duplicate searchKeyword for same session", async () => {
    const session = await createVisitorSession();

    await createFavorite(session.id, {
      productName: "Flexispot E5",
      searchKeyword: "Flexispot E5",
    });

    await createFavorite(session.id, {
      productName: "Flexispot E5 Pro",
      searchKeyword: "Flexispot E5",
      trustScore: 90,
    });

    const items = await listFavorites(session.id);
    expect(items).toHaveLength(1);
    expect(items[0]!.productName).toBe("Flexispot E5 Pro");
    expect(items[0]!.trustScore).toBe(90);
  });

  it("deletes favorite by search keyword", async () => {
    const session = await createVisitorSession();

    await createFavorite(session.id, {
      productName: "Sony WH-1000XM5",
      searchKeyword: "Sony WH-1000XM5",
    });

    const deleted = await deleteFavoriteByKeyword(session.id, "Sony WH-1000XM5");
    expect(deleted).toBe(true);

    const items = await listFavorites(session.id);
    expect(items).toHaveLength(0);
  });
});
