import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { Buffer } from "node:buffer";
import edge from "../functions/manage_chat/index.ts";

Deno.test("only the owner can rename or delete, and interrupted private image cleanup is retryable", async () => {
  const user = crypto.randomUUID(), chat = crypto.randomUUID(), other = crypto.randomUUID();
  const key = randomBytes(32), kid = "local-test";
  const tokenBody = [{ alg: "HS256", kid }, {
    sub: user,
    role: "authenticated",
    aud: "authenticated",
    exp: Math.floor(Date.now() / 1000) + 120,
  }]
    .map((value) => Buffer.from(JSON.stringify(value)).toString("base64url")).join(".");
  const token = tokenBody + "." + createHmac("sha256", key).update(tokenBody).digest("base64url");
  const env = {
    SUPABASE_URL: "https://crochea-test.invalid",
    SUPABASE_PUBLISHABLE_KEYS: '{"default":"sb_publishable_fixture"}',
    SUPABASE_SECRET_KEYS: '{"default":"sb_secret_fixture"}',
    SUPABASE_JWKS: JSON.stringify({
      keys: [{ kty: "oct", alg: "HS256", kid, k: key.toString("base64url") }],
    }),
  };
  for (const [k, v] of Object.entries(env)) Deno.env.set(k, v);
  const previousFetch = globalThis.fetch;
  let exists = true, busy = true, cleanupFails = true, removed = false;
  const file = crypto.randomUUID() + ".jpg";
  const timestamp = "2026-12-12T01:01:01Z";
  const filters: string[] = [];
  const folders: string[] = [];
  globalThis.fetch = async (input, init) => {
    const req = new Request(input, init);
    const { pathname, searchParams } = new URL(req.url);
    const respond = (data: unknown) => Response.json(data);
    if (pathname.endsWith("/conversations")) {
      filters.push(searchParams.get("user_id") ?? "");
      if (!exists || searchParams.get("id") !== "eq." + chat) return respond([]);
      if (req.method === "PATCH") {
        assert.deepEqual(await req.json(), { title: "Scarf" });
        return respond([{ id: chat }]);
      }
      if (req.method === "DELETE") {
        assert.equal(searchParams.get("updated_at"), "eq." + timestamp);
        exists = false;
        return respond([{ id: chat }]);
      }
      return respond([{ updated_at: timestamp }]);
    }
    if (pathname.endsWith("/messages")) return respond(busy ? [{ id: 1 }] : []);
    if (pathname.endsWith("/list/chat-images")) {
      const { prefix } = await req.json();
      folders.push(prefix);
      return respond(prefix === user + "/" + chat && !removed ? [{ name: file }] : []);
    }
    if (req.method === "DELETE" && pathname.endsWith("/object/chat-images")) {
      assert.equal(exists, false);
      assert.deepEqual((await req.json()).prefixes, [user + "/" + chat + "/" + file]);
      if (cleanupFails) return Response.json({ message: "busy" }, { status: 409 });
      removed = true;
      return respond([{ name: file }]);
    }
    throw new Error("Unexpected test request " + pathname);
  };
  function invoke(payload: unknown, auth = token) {
    return edge.fetch(
      new Request("https://local.invalid/manage_chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(auth ? { Authorization: "Bearer " + auth } : {}) },
        body: JSON.stringify(payload),
      }),
    );
  }
  try {
    const del = { action: "delete", conversationId: chat };
    const edit = { ...del, action: "rename", title: "  Scarf  ", user_id: other };
    assert.equal((await invoke(del, "")).status, 401);
    assert.equal((await invoke({ ...del, conversationId: "../" })).status, 400);
    for (const title of [" ", "a".repeat(101), "a\nb"]) {
      assert.equal((await invoke({ ...edit, title })).status, 400);
    }
    assert.equal((await invoke({ ...edit, conversationId: other })).status, 404);
    assert.equal((await invoke({ ...del, conversationId: other })).status, 404);
    assert.deepEqual(await (await invoke(edit)).json(), { id: chat, title: "Scarf" });
    assert.equal((await invoke(del)).status, 409);
    assert.ok(exists);
    busy = false;
    assert.equal((await invoke(del)).status, 202);
    assert.ok(!exists && !removed);
    cleanupFails = false;
    assert.equal((await invoke(del)).status, 200);
    assert.ok(removed);
    assert.ok(filters.every((filter) => filter === "eq." + user));
    assert.ok(folders.every((folder) => folder.startsWith(user + "/")));
  } finally {
    globalThis.fetch = previousFetch;
    for (const name of Object.keys(env)) Deno.env.delete(name);
  }
});
