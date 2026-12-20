import {
  getLaundryResearch,
  ResearchInputError,
  ResearchNotFoundError,
  saveLaundryResearch,
} from "@/lib/laundry-db";
import { getRequestUser } from "@/lib/session";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const user = await getRequestUser(request);
  if (!user) {
    return Response.json(
      { error: "Sign in to view this research." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const { slug } = await context.params;
    const research = await getLaundryResearch(slug, user.id);
    if (!research) {
      return Response.json(
        { error: "Research not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }
    return Response.json(research, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Unable to load research", error);
    return Response.json({ error: "Unable to load the research." }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const user = await getRequestUser(request);
  if (!user) {
    return Response.json({ error: "Sign in to edit this research." }, { status: 401 });
  }

  try {
    const { slug } = await context.params;
    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const research = await saveLaundryResearch(slug, payload, user.id);
    return Response.json(research, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ResearchNotFoundError) {
      return Response.json({ error: "Research not found." }, { status: 404 });
    }
    if (error instanceof ResearchInputError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error("Unable to save research", error);
    return Response.json({ error: "Unable to save the research." }, { status: 500 });
  }
}
