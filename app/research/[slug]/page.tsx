import { notFound } from "next/navigation";
import { getDatabase } from "@/lib/cloudflare";
import { findResearchAccess } from "@/lib/research-access";
export const dynamic = "force-dynamic";

import { Suspense } from "react";

import { SiteHeader } from "@/components/site-header";
import { requirePageUser } from "@/lib/session";
import { ResearchPageClient } from "./research-page-client";

function ResearchFallback() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-16 sm:px-8">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-cobalt">
          ASG STUDIOS / Research workspace
        </p>
        <div className="mt-6 h-4 w-40 animate-pulse rounded-sm bg-[#E0E7E5]" />
        <div className="mt-5 h-12 w-2/3 animate-pulse rounded-md bg-[#E0E7E5]" />
        <div className="mt-4 h-4 w-1/2 animate-pulse rounded-sm bg-[#E7ECEA]" />
      </main>
    </div>
  );
}

export default async function ResearchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requirePageUser(`/research/${slug}`);
  if (!(await findResearchAccess(await getDatabase(), slug, user.id))) notFound();
  return (
    <Suspense fallback={<ResearchFallback />}>
      <ResearchPageClient slug={slug} user={user} />
    </Suspense>
  );
}
