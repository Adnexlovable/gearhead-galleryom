import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

// Account maintenance is available only to the authenticated database admin.
export const updateAdminPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ password: z.string().min(8).max(128) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("is_admin");
    if (roleError || !admin) throw new Error("Admin access required");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      password: data.password,
      email_confirm: true,
    });
    if (error) throw new Error("Could not update the admin password");
    try {
      const { error: logError } = await supabaseAdmin.from("admin_activity").insert({
        actor_id: context.userId,
        action: "password_change",
        entity: "account",
        entity_id: context.userId,
        summary: "Admin password changed",
        detail: {},
      });
      if (logError) console.error("[admin-activity] password log failed", logError.message);
    } catch (logError) {
      console.error("[admin-activity] password log failed", logError);
    }
    return { ok: true };
  });
