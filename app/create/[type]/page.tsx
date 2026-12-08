import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { FEATURES, getFeatureByType } from "@/lib/features";
import { isActivityType } from "@/lib/activities";
import { ActivityCreator } from "@/components/activities/creator";

export function generateStaticParams() {
  return FEATURES.filter(feature => feature.type !== "krathong").map(feature => ({ type: feature.type }));
}

export default async function CreateFeaturePage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  const feature = getFeatureByType(type);
  if (!feature) notFound();
  if (isActivityType(type)) return <div data-season="xmas"><SiteHeader /><main id="main-content" className="editor-main activity-editor" data-spread><header className="editor-heading"><h1>{feature.name}<span className="editor-title-tail"> ที่ทำด้วยใจ</span></h1><p>{feature.description}</p></header><ActivityCreator type={type} /></main></div>;
  notFound();
}
