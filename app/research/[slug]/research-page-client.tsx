"use client";

import { ResearchWorkspace } from "@/components/research/workspace";
import type { SessionUser } from "@/lib/session-core";

export function ResearchPageClient({ slug, user }: { slug: string; user: SessionUser }) {
  return <ResearchWorkspace slug={slug} user={user} />;
}
