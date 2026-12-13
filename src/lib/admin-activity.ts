import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export const ADMIN_ACTIVITY_ACTIONS = [
  "product_create",
  "product_update",
  "product_delete",
  "price_change",
  "order_status",
  "section_edit",
  "photo_upload",
  "password_change",
] as const;

export type AdminActivityAction = (typeof ADMIN_ACTIVITY_ACTIONS)[number];

export type AdminActivityInput = {
  action: AdminActivityAction;
  entity: string;
  entityId?: string;
  summary: string;
  detail?: Record<string, string | number | boolean | null>;
};

/** Append-only owner log. A failed insert never blocks the change the owner just saved. */
export async function logAdminActivity(entry: AdminActivityInput): Promise<void> {
  try {
    const { data } = await supabase.auth.getUser();
    const { error } = await supabase.from("admin_activity").insert({
      actor_id: data.user?.id ?? null,
      action: entry.action,
      entity: entry.entity,
      entity_id: entry.entityId ?? null,
      summary: entry.summary.trim().slice(0, 240),
      detail: (entry.detail ?? {}) as Json,
    });
    if (error) console.error("[admin-activity]", error.message);
  } catch (error) {
    console.error("[admin-activity]", error);
  }
}
