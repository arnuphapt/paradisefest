"use client";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import type { ActivityPayload } from "@/lib/activities";

export interface SceneTools {
  tool: "orbit" | "pipe" | "sprinkle" | "topper" | "candle" | "erase" | "move";
  tier: number;
  piping: number;
  topping: number;
  sprinkle: number;
  color: string;
  selectedStem: number;
}
interface EditorValue {
  tools: SceneTools;
  setTools(patch: Partial<SceneTools>): void;
  commit(payload: ActivityPayload): void;
  undo(): void;
  redo(): void;
  canUndo: boolean;
  canRedo: boolean;
}
const Context = createContext<EditorValue | null>(null);
export const useActivityEditor = () => useContext(Context);
export function ActivityEditorProvider({ payload, onChange, children, onInspect }: { payload: ActivityPayload; onChange(payload: ActivityPayload): void; children: ReactNode; onInspect?(): void }) {
  const [tools, updateTools] = useState<SceneTools>({ tool: "orbit", tier: 0, piping: 4, topping: 0, sprinkle: 0, color: "#fffbf2", selectedStem: 0 });
  const history = useRef<ActivityPayload[]>([]), future = useRef<ActivityPayload[]>([]), latest = useRef(payload);
  latest.current = payload;
  const [, refresh] = useState(0);
  function commit(next: ActivityPayload) { history.current.push(structuredClone(latest.current)); history.current = history.current.slice(-40); future.current = []; onChange(next); refresh(v => v + 1); }
  function undo() { const next = history.current.pop(); if (!next) return; future.current.push(structuredClone(latest.current)); onChange(next); refresh(v => v + 1); }
  function redo() { const next = future.current.pop(); if (!next) return; history.current.push(structuredClone(latest.current)); onChange(next); refresh(v => v + 1); }
  return <Context.Provider value={{ tools, setTools: patch => { updateTools(previous => ({ ...previous, ...patch })); if (patch.tool && patch.tool !== "orbit") onInspect?.(); }, commit, undo, redo, canUndo: !!history.current.length, canRedo: !!future.current.length }}>{children}</Context.Provider>;
}
export function EditorHistory() {
  const editor = useActivityEditor();
  if (!editor) return null;
  return <div className="activity-editor-history" aria-label="ประวัติการแต่ง"><button type="button" disabled={!editor.canUndo} onClick={editor.undo}>ย้อนกลับ</button><button type="button" disabled={!editor.canRedo} onClick={editor.redo}>ทำซ้ำ</button></div>;
}
