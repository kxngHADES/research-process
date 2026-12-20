export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/session";
import { sanitizeNextPath } from "@/lib/session-core";

export const metadata: Metadata = {
  title: "Sign in · Research Process",
  description: "Sign in to your Research Process account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/");

  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : null;
  return <AuthForm mode="login" next={sanitizeNextPath(rawNext)} />;
}
