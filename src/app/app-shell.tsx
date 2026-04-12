"use client";

import { PropsWithChildren } from "react";
import { LanguageSwitcherWrapper } from "./language-switcher";

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="relative">
      <div className="absolute right-5 top-6 z-50">
        <LanguageSwitcherWrapper />
      </div>
      {children}
    </div>
  );
}
