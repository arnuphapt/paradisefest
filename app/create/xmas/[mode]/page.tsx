import { notFound } from "next/navigation";
import { XMAS_EVENT_MODES } from "@/components/activities/xmas-mode-picker";
import { TreeEditor } from "@/components/activities/tree-editor";
import { BoothEditor } from "@/components/activities/booth-editor";
import { GlobeEditor } from "@/components/activities/globe-editor";

export function generateStaticParams() {
  return XMAS_EVENT_MODES.map(m => ({ mode: m.id }));
}

export default async function XmasModePage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  const entry = XMAS_EVENT_MODES.find(m => m.id === mode);
  if (!entry) notFound();
  if (entry.id === "tree") return <TreeEditor />;
  if (entry.id === "booth") return <div data-season="xmas"><BoothEditor /></div>;
  return <div data-season="xmas"><GlobeEditor /></div>;
}
