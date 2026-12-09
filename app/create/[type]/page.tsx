import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, getFeatureByType } from "@/lib/features";
import { isActivityType, type ActivityType } from "@/lib/activities";
import { ActivityCreator } from "@/components/activities/creator";

export function generateStaticParams() {
  return FEATURES.filter(feature => feature.type !== "krathong").map(feature => ({ type: feature.type }));
}

/* ?mode= is request-time data: read it inside Suspense so the rest of the route stays prerendered. */
async function ModeCreator({ type, searchParams }: { type: ActivityType; searchParams: Promise<{ mode?: string | string[] }> }) {
  const { mode } = await searchParams;
  return <ActivityCreator type={type} initialMode={typeof mode === "string" ? mode : undefined} />;
}

export default async function CreateFeaturePage({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ mode?: string | string[] }> }) {
  const { type } = await params;
  const feature = getFeatureByType(type);
  if (!feature) notFound();
  if (isActivityType(type)) return <div data-season="xmas"><SiteHeader /><main id="main-content" className="editor-main activity-editor" data-spread><header className="editor-heading"><h1>{feature.name}<span className="editor-title-tail"> ที่ทำด้วยใจ</span></h1><p>{feature.description}</p></header><Suspense fallback={null}><ModeCreator type={type} searchParams={searchParams} /></Suspense></main></div>;
  notFound();
}
