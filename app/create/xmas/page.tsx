import { SiteHeader } from "@/components/site-header";
import { XmasModeScene } from "@/components/activities/xmas-mode-picker";

export default function XmasEventPage() {
  return <div data-season="xmas"><SiteHeader /><main id="main-content" className="editor-main activity-editor" data-spread><XmasModeScene /></main></div>;
}
