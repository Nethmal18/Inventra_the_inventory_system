import { cookies } from "next/headers";
import type { Language } from "@/lib/i18n/translations";
import { en, si } from "@/lib/i18n/translations";

export async function getLanguageFromCookie(): Promise<Language> {
  const cookieStore = await cookies();
  const language = cookieStore.get("language")?.value as Language | undefined;
  return language && (language === "en" || language === "si") ? language : "en";
}

export async function getTranslations() {
  const language = await getLanguageFromCookie();
  return language === "si" ? si : en;
}
