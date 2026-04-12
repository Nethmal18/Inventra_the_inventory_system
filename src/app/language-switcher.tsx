"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Language } from "@/lib/i18n/translations";

type LanguageSwitcherProps = {
  currentLanguage?: Language;
};

export function LanguageSwitcherWrapper({
  currentLanguage = "en",
}: LanguageSwitcherProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nextLanguage = currentLanguage === "en" ? "si" : "en";

  const toggleLanguage = async () => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/set-language", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: nextLanguage }),
      });

      if (!response.ok) {
        throw new Error("Language update failed");
      }

      localStorage.setItem("language", nextLanguage);
    } catch {
      setIsSubmitting(false);
      return;
    }

    router.refresh();
    setIsSubmitting(false);
  };

  return (
    <button
      onClick={toggleLanguage}
      disabled={isSubmitting}
      className="inline-flex items-center gap-2 rounded-xl border border-border bg-white/92 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-foreground transition hover:-translate-y-0.5 hover:border-accent hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-70"
      title="Change language"
    >
      <span className="text-sm">{currentLanguage === "en" ? "EN" : "SN"}</span>
      <span className="rounded-md bg-accent-soft px-2 py-1 text-[10px] tracking-[0.14em] text-accent">
        {isSubmitting ? "..." : nextLanguage === "si" ? "SN" : "EN"}
      </span>
    </button>
  );
}
