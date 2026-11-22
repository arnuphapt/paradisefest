"use server";

import { isValidGiftSlug } from "@/lib/gifts";
import { createSupabaseServerClient } from "@/lib/supabase";

export async function markGiftOpenedAction(slug: string): Promise<void> {
  if (!isValidGiftSlug(slug)) {
    return;
  }

  try {
    const supabase = createSupabaseServerClient();
    await supabase.rpc("mark_gift_opened", { p_slug: slug });
  } catch {
    // Silent failure: opening a gift must never be blocked.
  }
}
