import { getRequestUser } from "@/lib/session";
import { getDashboardData } from "@/lib/laundry-db";

export async function GET(request: Request) {
  const user = await getRequestUser(request);
  if (!user) {
    return Response.json(
      { error: "Sign in to view your research." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const data = await getDashboardData(user.id);
  return Response.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
