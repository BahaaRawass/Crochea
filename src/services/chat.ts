import { supabaseClient as db } from "../utils/supabase";
import type { Tables } from "../../database.types";

export type Conversation = Pick<Tables<"conversations">, "id" | "title" | "updated_at"> & {
  image_path: string | null;
};
export type Message = Pick<
  Tables<"messages">,
  "id" | "role" | "content" | "image_path" | "image_number" | "request_id"
>;
export type Turn = { message: string; requestId: string; conversationId?: string };

type ChatChange = { action: "rename"; title: string } | { action: "delete" };

export async function changeChat(conversationId: string, change: ChatChange) {
  const { data, error } = await db.functions.invoke<{
    title?: string;
    deleted?: boolean;
    cleanupPending?: boolean;
  }>("manage_chat", { body: { conversationId, ...change } });
  if (error?.context instanceof Response) {
    const detail = await error.context.json().catch(() => null);
    if (typeof detail?.error === "string") throw new Error(detail.error);
  }
  if (error || !data || (change.action === "rename" ? !data.title : !data.deleted)) {
    throw new Error("Could not update your chat. Please try again.");
  }
  return data;
}

export async function conversations(user: string) {
  const rows: Conversation[] = [];
  for (let offset = 0;; offset += 100) {
    // Embed just the newest image per chat, keeping text-only chats in the list.
    const { data } = await db.from("conversations").select("id,title,updated_at,messages(image_path)")
      .eq("user_id", user).not("messages.image_path", "is", null)
      .order("id", { referencedTable: "messages", ascending: false }).limit(1, { referencedTable: "messages" })
      .order("updated_at", { ascending: false }).order("id").range(offset, offset + 99).throwOnError();
    for (const { messages, ...chat } of data) {
      rows.push({ ...chat, image_path: messages[0]?.image_path ?? null });
    }
    if (data.length < 100) return rows;
  }
}

export async function history(user: string, chat: string) {
  const rows: Message[] = [];
  for (let offset = 0;; offset += 100) {
    const { data } = await db.from("messages").select("id,role,content,image_path,image_number,request_id")
      .eq("conversation_id", chat).eq("user_id", user).order("id").range(offset, offset + 99).throwOnError();
    rows.push(...data);
    if (data.length < 100) return rows;
  }
}
export async function signImages(messages: Pick<Message, "image_path">[]) {
  const paths = messages.flatMap((m) => m.image_path ? [m.image_path] : []);
  const urls: Record<string, string> = {};
  for (let offset = 0; offset < paths.length; offset += 100) {
    const result = await db.storage.from("chat-images").createSignedUrls(
      paths.slice(offset, offset + 100),
      3600,
    );
    if (result.error) throw result.error;
    for (const entry of result.data) {
      if (entry.path && entry.signedUrl && !entry.error) urls[entry.path] = entry.signedUrl;
    }
  }
  return urls;
}
export async function sendTurn(turn: Turn): Promise<{ id?: string; error?: string }> {
  const { data, error } = await db.functions.invoke<{ conversationId: string }>("generate_image", {
    body: turn,
  });
  if (!error && data?.conversationId) return { id: data.conversationId };
  if (error?.context instanceof Response) {
    const detail = await error.context.json().catch(() => null);
    if (typeof detail?.error === "string") {
      return {
        error: detail.error,
        id: typeof detail.conversationId === "string" ? detail.conversationId : undefined,
      };
    }
  }
  return { error: "Your message could not be completed. Retry to continue." };
}
