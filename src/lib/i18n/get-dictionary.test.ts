import { describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/i18n/get-dictionary";

describe("getDictionary", () => {
  it("returns English dictionary", () => {
    const dictionary = getDictionary("en");
    expect(dictionary.header.history).toBe("History");
    expect(dictionary.search.placeholder).toContain("help choosing");
  });

  it("returns Chinese dictionary", () => {
    const dictionary = getDictionary("zh");
    expect(dictionary.header.history).toBe("历史");
    expect(dictionary.search.placeholder).toContain("今天");
  });
});
