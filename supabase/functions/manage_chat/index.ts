import { type SupabaseContext, withSupabase } from "@supabase/server";
import type { Database } from "../../../database.types.ts";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function failure(status: number, error: string) {
  return Response.json({ error }, { status });
}

// Only remove objects in the caller's exact private folder. Listing from the
// beginning after each batch also lets retries finish an interrupted cleanup.
async function removeImages(ctx: SupabaseContext<Database>, prefix: string) {
  const storage = ctx.supabaseAdmin.storage.from("chat-images");
  for (let batch = 0; batch < 100; batch++) {
    const files = await storage.list(prefix, { limit: 100 });
    if (files.error) throw files.error;
    if (files.data.length === 0) return batch > 0;
    const paths = files.data.map(({ name }) => {
      if (!/^[a-f0-9-]+\.(jpg|png)$/i.test(name)) throw new Error("Unexpected object");
      return prefix + "/" + name;
    });
    const result = await storage.remove(paths);
    if (result.error) throw result.error;
    if (result.data.length !== paths.length) throw new Error("Incomplete removal");
    if (paths.length < 100) return true;
  }
  throw new Error("Cleanup requires another batch");
}

export default {
  fetch: withSupabase<Database>({ auth: "user", audience: "authenticated" }, async (req, ctx) => {
    const owner = ctx.userClaims?.id;
    if (!owner || !uuid.test(owner) || ctx.userClaims?.role !== "authenticated") {
      return failure(401, "Sign in to manage your chats.");
    }
    if (req.method !== "POST") return failure(405, "Use POST.");
    if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return failure(415, "Send JSON.");
    }
    let body: unknown;
    try {
      let text = "";
      if (!req.body) return failure(400, "Missing request.");
      for await (const chunk of req.body.pipeThrough(new TextDecoderStream())) {
        text += chunk;
        if (text.length > 2048) return failure(413, "Request too large.");
      }
      body = JSON.parse(text);
    } catch {
      return failure(400, "Invalid JSON.");
    }
    if (!body || typeof body !== "object" || !("action" in body) || !("conversationId" in body) ||
      typeof body.conversationId !== "string" || !uuid.test(body.conversationId)) {
      return failure(400, "Invalid chat.");
    }
    const id = body.conversationId.toLowerCase();
    const admin = ctx.supabaseAdmin;
    try {
      if (body.action === "rename") {
        const title = "title" in body && typeof body.title === "string" ? body.title.trim() : "";
        if (!title || [...title].length > 100 || /\p{Cc}/u.test(title)) {
          return failure(400, "Use a single line of 1–100 characters.");
        }
        const renamed = await admin.from("conversations").update({ title })
          .eq("user_id", owner).eq("id", id).select("id").maybeSingle().throwOnError();
        return renamed.data ? Response.json({ id, title }) : failure(404, "Chat unavailable.");
      }
      if (body.action !== "delete") return failure(400, "Unknown action.");

      const chat = await ctx.supabase.from("conversations").select("updated_at")
        .eq("user_id", owner).eq("id", id).maybeSingle().throwOnError();
      if (chat.data) {
        const active = await ctx.supabase.from("messages").select("id").eq("conversation_id", id)
          .eq("user_id", owner).gt("lease_until", new Date().toISOString()).limit(1).throwOnError();
        if (active.data.length) return failure(409, "Wait for the current reply, then delete this chat.");

        // FK cascade removes messages and revokes access to private images.
        // A turn started after our read changes updated_at, invalidating this delete.
        const deleted = await admin.from("conversations").delete()
          .eq("user_id", owner).eq("id", id).eq("updated_at", chat.data.updated_at)
          .select("id").maybeSingle().throwOnError();
        if (!deleted.data) return failure(409, "This chat changed. Try again.");
      }
      // A repeated delete is safe, including after losing the first response.
      // Never accept a bucket, object path or user ID from the request.
      try {
        const cleaned = await removeImages(ctx, owner + "/" + id);
        if (!chat.data && !cleaned) return failure(404, "Chat unavailable.");
      } catch {
        return Response.json({ deleted: true, cleanupPending: true }, { status: 202 });
      }
      return Response.json({ deleted: true });
    } catch {
      return failure(503, "Could not update your chat. Please try again.");
    }
  }),
};
