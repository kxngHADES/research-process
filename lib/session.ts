import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getDatabase, type Database } from "@/lib/cloudflare";
import {
  generateSessionToken,
  hashSessionToken,
  parseSessionCookie,
  SESSION_COOKIE,
  type SessionUser,
} from "@/lib/session-core";

async function findUserByToken(db: Database, token: string | null): Promise<SessionUser | null> {
  if (!token) return null;
  const tokenHash = await hashSessionToken(token);
  const row = await db
    .prepare(
      `SELECT u.id, u.username
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > datetime('now')`,
    )
    .bind(tokenHash)
    .first<SessionUser>();
  return row ? { id: Number(row.id), username: row.username } : null;
}

export async function createSession(db: Database, userId: number): Promise<string> {
  await db.prepare("DELETE FROM auth_sessions WHERE expires_at <= datetime('now')").run();
  const token = generateSessionToken();
  const tokenHash = await hashSessionToken(token);
  await db
    .prepare(
      "INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', '+7 days'))",
    )
    .bind(tokenHash, userId)
    .run();
  return token;
}

export async function revokeSessionToken(db: Database, token: string | null): Promise<void> {
  if (!token) return;
  const tokenHash = await hashSessionToken(token);
  await db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").bind(tokenHash).run();
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value ?? null;
    if (!token) return null;
    return await findUserByToken(await getDatabase(), token);
  } catch {
    return null;
  }
}

export async function getRequestUser(request: Request): Promise<SessionUser | null> {
  try {
    const token = parseSessionCookie(request.headers.get("cookie"));
    return await findUserByToken(await getDatabase(), token);
  } catch {
    return null;
  }
}

export async function requirePageUser(nextPath: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}
