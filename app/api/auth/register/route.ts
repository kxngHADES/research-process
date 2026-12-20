import { NextResponse } from "next/server";

import { hashPassword, isUniqueConstraintError, parseCredentials } from "@/lib/auth";
import { getDatabase } from "@/lib/cloudflare";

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
    const existing = await db
      .prepare("SELECT id FROM users WHERE username = ?")
      .bind(credentials.username)
      .first<{ id: number }>();
    if (existing) {
      return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
    }

    const passwordHash = await hashPassword(credentials.password);
    const result = await db
      .prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)")
      .bind(credentials.username, passwordHash)
      .run();
    const userId = result.meta?.last_row_id ?? null;

    // Only a brand-new database's first account adopts legacy unowned research.
    if (userId !== null) {
      await db
        .prepare(
          `UPDATE researches
           SET created_by = ?1
           WHERE created_by IS NULL
             AND (SELECT COUNT(*) FROM users) = 1`,
        )
        .bind(userId)
        .run();
    }

    return NextResponse.json(
      {
        user: {
          id: userId,
          username: credentials.username,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
    }
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Unable to create the account right now." }, { status: 500 });
  }
}
