import type { Locale } from "@prisma/client";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import en from "@/lib/i18n/dictionaries/en.json";
import zh from "@/lib/i18n/dictionaries/zh.json";

const dictionaries = {
  en,
  zh,
} as const;

export type Dictionary = typeof en;

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}
