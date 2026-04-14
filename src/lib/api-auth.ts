import { NextResponse } from "next/server";

function readConfiguredApiKey() {
  return process.env.INVENTRA_ADMIN_API_KEY?.trim() ?? "";
}

function readProvidedApiKey(request: Request) {
  const headerKey = request.headers.get("x-inventra-api-key")?.trim() ?? "";

  if (headerKey) {
    return headerKey;
  }

  const authorization = request.headers.get("authorization")?.trim() ?? "";

  if (!authorization.toLowerCase().startsWith("bearer ")) {
    return "";
  }

  return authorization.slice(7).trim();
}

export function requireAdminApiKey(request: Request) {
  const configuredKey = readConfiguredApiKey();

  if (!configuredKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Admin API key is not configured on the server. Set INVENTRA_ADMIN_API_KEY.",
      },
      { status: 503 },
    );
  }

  const providedKey = readProvidedApiKey(request);

  if (!providedKey || providedKey !== configuredKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Unauthorized. Provide x-inventra-api-key or Authorization: Bearer <key>.",
      },
      { status: 401 },
    );
  }

  return null;
}
