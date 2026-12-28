import type { Locale } from "@prisma/client";

export const LOCALES = ["en", "zh"] as const satisfies readonly Locale[];

export const DEFAULT_LOCALE: Locale = "en";

export function isAppLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function htmlLangAttribute(locale: Locale): string {
  return locale === "zh" ? "zh-Hans" : "en";
}
