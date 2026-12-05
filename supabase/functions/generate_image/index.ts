import { type SupabaseContext, withSupabase } from "@supabase/server";
import type { Database } from "../../../database.types.ts";
import { ChatError, isRecord, planTurn, renderDesign } from "./workers.ts";

const maxBodyBytes = 32 * 1024;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const bucket = "chat-images";

function errorResponse(status: number, error: string, headers?: HeadersInit) {
  return Response.json({ error }, { status, headers });
}
type Input = { prompt: string } | { message: string; requestId: string; conversationId?: string };
async function readInput(req: Request): Promise<Input | Response> {
  const mediaType = req.headers.get("content-type")?.split(";")[0].trim()
    .toLowerCase();
  if (mediaType !== "application/json") {
    return errorResponse(415, "Send the prompt as application/json.");
  }
  if (!req.body) return errorResponse(400, "A JSON body is required.");

  // Count the actual bytes so the limit also covers chunked requests.
  const buffer = new Uint8Array(maxBodyBytes);
  let length = 0;
  let body: unknown;
  try {
    for await (const chunk of req.body) {
      if (length + chunk.length > maxBodyBytes) {
        return errorResponse(413, "The request body is too large.");
      }
      buffer.set(chunk, length);
      length += chunk.length;
    }
    body = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(
        buffer.subarray(0, length),
      ),
    );
  } catch {
    return errorResponse(400, "The request body must be valid JSON.");
  }
  if (!isRecord(body)) return errorResponse(400, "Expected a JSON object.");
  const chat = "message" in body || "requestId" in body || "conversationId" in body;
  const value = chat ? body.message : body.prompt;
  const message = typeof value === "string" ? value.trim() : "";
  if (!message || [...message].length > 2048 || message.includes("\0")) {
    return errorResponse(400, "Use a message of 1–2048 characters.");
  }
  if (!chat) return { prompt: message };
  if (typeof body.requestId !== "string" || !uuid.test(body.requestId)) {
    return errorResponse(400, "A valid request ID is required.");
  }
  const id = body.conversationId;
  if (id !== undefined && (typeof id !== "string" || !uuid.test(id))) {
    return errorResponse(400, "Invalid conversation ID.");
  }
  return { message, requestId: body.requestId, conversationId: id };
}

async function handleTurn(
  ctx: SupabaseContext<Database>,
  user: string,
  input: Extract<Input, { message: string }>,
) {
  const { supabase: db, supabaseAdmin: admin } = ctx;
  const { message, requestId, conversationId } = input;
  const claim = await db.rpc("begin_chat_turn", {
    p_request: requestId,
    p_message: message,
    ...(conversationId ? { p_conversation: conversationId } : {}),
  });
  if (claim.error) {
    if (claim.error.code === "PT404") return errorResponse(404, "Conversation not found.");
    if (claim.error.code === "PT409") {
      return errorResponse(409, "Reopen this chat and retry the unfinished message.");
    }
    throw claim.error;
  }
  const turn = claim.data;
  if (!isRecord(turn) || typeof turn.conversationId !== "string") throw new Error("Invalid turn claim");
  const chat = turn.conversationId;
  if (turn.state === "busy") {
    return Response.json({ conversationId: chat, error: "This turn is already processing. Retry shortly." }, {
      status: 409,
    });
  }
  const done = () =>
    Response.json({ conversationId: chat, requestId }, { headers: { "Cache-Control": "no-store" } });
  if (turn.state === "complete") return done();
  const attempt = turn.attempt;
  if (turn.state !== "claimed" || typeof attempt !== "string") throw new Error("Invalid attempt");
  try {
    const history = await db.from("messages").select("role,content,image_number,image_description").eq(
      "conversation_id",
      chat,
    )
      .neq("request_id", requestId).order("id", { ascending: false }).limit(24).throwOnError();
    const catalog = db.from("messages").select("image_number,image_description").eq("conversation_id", chat)
      .not("image_number", "is", null);
    const recent = await catalog.order("image_number", { ascending: false }).limit(12).throwOnError();
    const numbers = new Set([
      1,
      ...Array.from(message.matchAll(/(?:\bimage\s*#?\s*|#)(\d{1,8})\b/gi), (m) => Number(m[1])),
    ]);
    const older = await db.from("messages").select("image_number,image_description").eq(
      "conversation_id",
      chat,
    ).in("image_number", [...numbers]).throwOnError();
    // Retrieve older descriptive references even when the conversation outgrows the model window.
    const terms = [...new Set(message.toLowerCase().match(/[\p{L}]{3,}/gu) ?? [])]
      .filter((word) =>
        ![
          "the",
          "that",
          "this",
          "make",
          "please",
          "with",
          "image",
          "instead",
          "from",
          "them",
          "earlier",
          "change",
        ].includes(word)
      ).slice(0, 6);
    const matches = terms.length && recent.data.length === 12
      ? await db.from("messages")
        .select("image_number,image_description").eq("conversation_id", chat).not("image_number", "is", null)
        .or(terms.map((word) => `image_description.ilike.%${word}%`).join(",")).order("image_number").limit(8)
        .throwOnError()
      : { data: [] };
    const designs = [
      ...new Map([...older.data, ...recent.data, ...matches.data].map((d) => [d.image_number, d])).values(),
    ];
    const plan = await planTurn(message, history.data, designs);
    let path: string | undefined;
    if (plan.action === "generate" || plan.action === "edit") {
      let source: Blob | undefined;
      if (plan.source !== null) {
        const { data } = await db.from("messages").select("image_path").eq("conversation_id", chat).eq(
          "image_number",
          plan.source,
        ).single().throwOnError();
        if (!data.image_path) throw new Error("Missing reference");
        const object = await db.storage.from(bucket).download(data.image_path);
        if (object.error) throw object.error;
        source = object.data;
      }
      const { blob } = await renderDesign(plan.instruction, source, plan.redrawPattern);
      path = [user, chat, attempt + (blob.type === "image/jpeg" ? ".jpg" : ".png")].join("/");
      const upload = await admin.storage.from(bucket).upload(path, blob, {
        contentType: blob.type,
        upsert: false,
      });
      if (upload.error) throw upload.error;
    }
    const finished = await admin.rpc("finish_chat_turn", {
      p_user: user,
      p_request: requestId,
      p_attempt: attempt,
      p_reply: plan.reply,
      ...(path ? { p_path: path, p_description: plan.instruction } : {}),
      ...(plan.source !== null ? { p_source: plan.source } : {}),
    });
    if (finished.error) {
      // A definite SQL rejection rolled back. An ambiguous transport failure may
      // already have committed, so preserve the object in that case.
      if (path && /^[A-Z0-9]{5}$/.test(finished.error.code)) await admin.storage.from(bucket).remove([path]);
      throw finished.error;
    }
    return done();
  } catch (e) {
    await admin.from("messages").update({ attempt_id: null, lease_until: null }).eq("user_id", user).eq(
      "role",
      "user",
    ).eq("request_id", requestId).eq("attempt_id", attempt);
    console.error("Chat turn failed", requestId, e instanceof ChatError ? e.status : "persistence");
    return Response.json({
      conversationId: chat,
      error: e instanceof ChatError ? e.message : "Could not finish saving your design. Retry this message.",
    }, { status: e instanceof ChatError ? e.status : 503 });
  }
}

export default {
  fetch: withSupabase<Database>({ auth: "user", audience: "authenticated" }, async (req, ctx) => {
    if (!ctx.userClaims?.id || ctx.userClaims.role !== "authenticated") {
      return errorResponse(401, "A signed-in user is required.");
    }
    if (req.method !== "POST") return errorResponse(405, "Use POST.", { Allow: "POST, OPTIONS" });
    try {
      const input = await readInput(req);
      if (input instanceof Response) return input;
      if ("prompt" in input) {
        const { image } = await renderDesign(input.prompt);
        return Response.json({ result: { image } }, { headers: { "Cache-Control": "no-store" } });
      }
      return await handleTurn(ctx, ctx.userClaims.id, input);
    } catch (e) {
      return errorResponse(
        e instanceof ChatError ? e.status : 503,
        e instanceof ChatError ? e.message : "The design studio is unavailable. Retry shortly.",
      );
    }
  }),
};
