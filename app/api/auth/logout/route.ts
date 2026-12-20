import { NextResponse } from "next/server";

import { getDatabase } from "@/lib/cloudflare";
import { revokeSessionToken } from "@/lib/session";
import { parseSessionCookie, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session-core";

export async function POST(request: Request) {
  try {
    const token = parseSessionCookie(request.headers.get("cookie"));
    await revokeSessionToken(await getDatabase(), token);
  } catch (error) {
    console.error("Logout session cleanup failed", error);
  }

  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(request), maxAge: 0 });
  return response;
}
