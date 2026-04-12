import { NextResponse } from "next/server";
import { syncDashboardAlerts } from "@/lib/alerts";

async function runSync() {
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
}

export async function GET() {
  return runSync();
}

export async function POST() {
  return runSync();
}
