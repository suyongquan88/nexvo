import { useSessionContext } from "@/providers/SessionProvider";

export function useDictionary() {
  const { dictionary, locale, setLocale } = useSessionContext();
  return { dictionary, locale, setLocale };
}
