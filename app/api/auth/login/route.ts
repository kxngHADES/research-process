import { NextResponse } from "next/server";

import { hashPassword, parseCredentials, verifyPassword } from "@/lib/auth";
import type { UserRow } from "@/lib/auth";
import { getDatabase } from "@/lib/cloudflare";
import { createSession } from "@/lib/session";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/session-core";

let dummyHash: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword("not-a-real-password");
  return dummyHash;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const credentials = parseCredentials(payload);
  if ("error" in credentials) {
    return NextResponse.json({ error: credentials.error }, { status: 400 });
  }

  try {
    const db = await getDatabase();
    const user = await db
      .prepare("SELECT id, username, password_hash FROM users WHERE username = ?")
      .bind(credentials.username)
      .first<UserRow>();

    if (!user) {
      await verifyPassword(credentials.password, await getDummyHash());
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    const valid = await verifyPassword(credentials.password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }

    const token = await createSession(db, user.id);
    const response = NextResponse.json({ user: { id: user.id, username: user.username } });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(request));
    return response;
  } catch (error) {
    console.error("Login failed", error);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
