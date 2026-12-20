import type { Database } from "@/lib/cloudflare";
import type { ResearchAccess, ResearchMember, ResearchRole } from "@/lib/laundry";

export interface ResearchAccessCheck {
  researchId: number;
  ownerId: number;
  role: ResearchRole;
}

type Row = Record<string, unknown>;

function num(row: Row, key: string): number {
  const value = row[key];
  const parsed = typeof value === "number" ? value : Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function str(row: Row, key: string): string {
  const value = row[key];
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

export async function findResearchAccess(
  db: Database,
  slug: string,
  userId: number,
): Promise<ResearchAccessCheck | null> {
  const row = await db
    .prepare(
      `SELECT r.id, r.created_by,
              EXISTS(
                SELECT 1 FROM research_members m
                WHERE m.research_id = r.id AND m.user_id = ?2
              ) AS is_member
       FROM researches r
       WHERE r.slug = ?1 AND r.created_by IS NOT NULL`,
    )
    .bind(slug, userId)
    .first<Row>();
  if (!row) return null;

  const researchId = num(row, "id");
  const ownerId = num(row, "created_by");
  if (ownerId === userId) return { researchId, ownerId, role: "owner" };
  if (num(row, "is_member") === 1) return { researchId, ownerId, role: "collaborator" };
  return null;
}

export async function getResearchAccessInfo(
  db: Database,
  researchId: number,
  userId: number,
): Promise<ResearchAccess | null> {
  const ownerRow = await db
    .prepare(
      `SELECT r.created_by, u.username AS owner_username
       FROM researches r
       JOIN users u ON u.id = r.created_by
       WHERE r.id = ?`,
    )
    .bind(researchId)
    .first<Row>();
  if (!ownerRow) return null;

  const ownerId = num(ownerRow, "created_by");
  const memberRows = await db
    .prepare(
      `SELECT u.id, u.username, m.created_at
       FROM research_members m
       JOIN users u ON u.id = m.user_id
       WHERE m.research_id = ?
       ORDER BY m.created_at ASC, u.username COLLATE NOCASE ASC`,
    )
    .bind(researchId)
    .all<Row>();

  const members: ResearchMember[] = (memberRows.results ?? []).map((row) => ({
    id: num(row, "id"),
    username: str(row, "username"),
    addedAt: str(row, "created_at"),
  }));

  const isOwner = ownerId === userId;
  const isMember = members.some((member) => member.id === userId);
  if (!isOwner && !isMember) return null;

  return {
    owner: { id: ownerId, username: str(ownerRow, "owner_username") },
    members,
    role: isOwner ? "owner" : "collaborator",
    canManageAccess: isOwner,
  };
}

export type AddMemberResult =
  | { ok: true; member: ResearchMember }
  | { ok: false; status: 404 | 409; error: string };

export async function addResearchMember(
  db: Database,
  researchId: number,
  username: string,
  addedBy: number,
): Promise<AddMemberResult> {
  const research = await db
    .prepare("SELECT created_by FROM researches WHERE id = ?")
    .bind(researchId)
    .first<Row>();
  if (!research) return { ok: false, status: 404, error: "Research not found." };

  const target = await db
    .prepare("SELECT id, username FROM users WHERE username = ?")
    .bind(username)
    .first<Row>();
  if (!target) return { ok: false, status: 404, error: "No registered user has that username." };

  const targetId = num(target, "id");
  const ownerId = research.created_by == null ? 0 : num(research, "created_by");
  if (targetId === ownerId) {
    return { ok: false, status: 409, error: "That user already owns this research." };
  }

  const result = await db
    .prepare("INSERT OR IGNORE INTO research_members (research_id, user_id, added_by) VALUES (?, ?, ?)")
    .bind(researchId, targetId, addedBy)
    .run();
  if ((result.meta?.changes ?? 0) === 0) {
    return { ok: false, status: 409, error: "That user is already a collaborator." };
  }

  const added = await db
    .prepare(
      `SELECT m.created_at
       FROM research_members m
       WHERE m.research_id = ? AND m.user_id = ?`,
    )
    .bind(researchId, targetId)
    .first<Row>();

  return {
    ok: true,
    member: {
      id: targetId,
      username: str(target, "username"),
      addedAt: added ? str(added, "created_at") : "",
    },
  };
}

export async function removeResearchMember(
  db: Database,
  researchId: number,
  userId: number,
): Promise<boolean> {
  const result = await db
    .prepare("DELETE FROM research_members WHERE research_id = ? AND user_id = ?")
    .bind(researchId, userId)
    .run();
  return (result.meta?.changes ?? 0) > 0;
}
