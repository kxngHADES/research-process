import { getDatabase } from "@/lib/cloudflare";
import { findResearchAccess, removeResearchMember } from "@/lib/research-access";
import { getRequestUser } from "@/lib/session";

interface RouteContext {
  params: Promise<{ slug: string; userId: string }>;
}

export async function DELETE(request: Request, context: RouteContext) {
  const user = await getRequestUser(request);
  if (!user) {
    return Response.json({ error: "Sign in to manage access." }, { status: 401 });
  }

  const params = await context.params;
  const targetUserId = /^\d+$/.test(params.userId) ? Number(params.userId) : NaN;
  if (!Number.isSafeInteger(targetUserId) || targetUserId <= 0) {
    return Response.json({ error: "Invalid member id." }, { status: 400 });
  }

  try {
    const db = await getDatabase();
    const access = await findResearchAccess(db, params.slug, user.id);
    if (!access) return Response.json({ error: "Research not found." }, { status: 404 });
    if (access.role !== "owner") {
      return Response.json({ error: "Only the owner can manage access." }, { status: 403 });
    }
    if (targetUserId === access.ownerId) {
      return Response.json({ error: "Owner access cannot be removed." }, { status: 400 });
    }

    const removed = await removeResearchMember(db, access.researchId, targetUserId);
    if (!removed) {
      return Response.json({ error: "Collaborator not found." }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Unable to remove collaborator", error);
    return Response.json({ error: "Unable to update access right now." }, { status: 500 });
  }
}
