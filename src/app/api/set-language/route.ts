import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { Language } from "@/lib/i18n/translations";

export async function POST(request: Request) {
  try {
    const { language } = await request.json();

    if (!language || (language !== "en" && language !== "si")) {
      return NextResponse.json(
        { error: "Invalid language" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set("language", language as Language, {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to set language" },
      { status: 500 }
    );
  }
}
