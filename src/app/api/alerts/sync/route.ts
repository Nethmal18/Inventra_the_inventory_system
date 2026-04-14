import { NextResponse } from "next/server";
import { syncDashboardAlerts } from "@/lib/alerts";
import { requireAdminApiKey } from "@/lib/api-auth";

async function runSync(request: Request) {
  const unauthorizedResponse = requireAdminApiKey(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  try {
    const result = await syncDashboardAlerts({
      sendEmail: true,
      sendSms: false,
    });

    return NextResponse.json({
      ok: true,
      created: result.created,
      dismissed: result.dismissed,
      emailed: result.emailed,
      emailFailed: result.emailFailed,
      smsSent: result.smsSent,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Alert sync failed",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  return runSync(request);
}

export async function POST(request: Request) {
  return runSync(request);
}
