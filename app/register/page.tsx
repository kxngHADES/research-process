export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Register · Research Process",
  description: "Create a Research Process account.",
};

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");
  return <AuthForm mode="register" />;
}
