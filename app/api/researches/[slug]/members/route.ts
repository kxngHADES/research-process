import { parseMemberUsername } from "@/lib/auth";
import { getDatabase } from "@/lib/cloudflare";
import { addResearchMember, findResearchAccess } from "@/lib/research-access";
import { getRequestUser } from "@/lib/session";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  const user = await getRequestUser(request);
  if (!user) {
    return Response.json({ error: "Sign in to manage access." }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const username = parseMemberUsername(payload);
  if (typeof username !== "string") {
    return Response.json({ error: username.error }, { status: 400 });
  }

  try {
    const { slug } = await context.params;
    const db = await getDatabase();
    const access = await findResearchAccess(db, slug, user.id);
    if (!access) return Response.json({ error: "Research not found." }, { status: 404 });
    if (access.role !== "owner") {
      return Response.json({ error: "Only the owner can manage access." }, { status: 403 });
    }

    const result = await addResearchMember(db, access.researchId, username, user.id);
    if (!result.ok) return Response.json({ error: result.error }, { status: result.status });
    return Response.json(
      { member: result.member },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Unable to add collaborator", error);
    return Response.json({ error: "Unable to update access right now." }, { status: 500 });
  }
}
