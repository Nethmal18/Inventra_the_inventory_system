import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

function getBasicAuthCredentials() {
  const username = process.env.INVENTRA_APP_USERNAME?.trim() ?? "";
  const password = process.env.INVENTRA_APP_PASSWORD?.trim() ?? "";

  if (!username || !password) {
    return null;
  }

  return { username, password };
}

function readAuthorizationCredentials(request: NextRequest) {
  const authorization = request.headers.get("authorization") ?? "";

  if (!authorization.startsWith("Basic ")) {
    return null;
  }

  const encoded = authorization.slice(6);

  try {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    const separatorIndex = decoded.indexOf(":");

    if (separatorIndex < 0) {
      return null;
    }

    return {
      username: decoded.slice(0, separatorIndex),
      password: decoded.slice(separatorIndex + 1),
    };
  } catch {
    return null;
  }
}

function requireBasicAuthIfConfigured(request: NextRequest) {
  const configuredCredentials = getBasicAuthCredentials();

  if (!configuredCredentials) {
    return null;
  }

  const requestCredentials = readAuthorizationCredentials(request);

  if (
    requestCredentials?.username === configuredCredentials.username &&
    requestCredentials.password === configuredCredentials.password
  ) {
    return null;
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Inventra"',
    },
  });
}

export async function proxy(request: NextRequest) {
  const unauthorizedResponse = requireBasicAuthIfConfigured(request);

  if (unauthorizedResponse) {
    return unauthorizedResponse;
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
