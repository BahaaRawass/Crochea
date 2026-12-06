import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { Buffer } from "node:buffer";
import edge from "../functions/generate_image/index.ts";

Deno.test("signed-in endpoint preserves legacy images and safely retries a failed chat turn", async () => {
  const user = crypto.randomUUID(), chat = crypto.randomUUID(), request = crypto.randomUUID();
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
    CLOUDFARE_ACCOUNT_ID: "a".repeat(32),
    WORKERS_TOKEN: "test-only",
  };
  for (const [k, v] of Object.entries(env)) Deno.env.set(k, v);
  const previousFetch = globalThis.fetch;
  let claimed = false, completed = false, providerFails = true, plans = 0, images = 0, uploads = 0;
  const attempt = crypto.randomUUID();
  const response = (data: unknown) => Response.json(data);
  globalThis.fetch = async (input, init) => {
    const req = new Request(input, init);
    const path = new URL(req.url).pathname;
    if (path.endsWith("/rpc/begin_chat_turn")) {
      assert.equal(req.headers.get("authorization"), "Bearer " + token);
      const input = await req.json();
      assert.equal(input.p_request, request);
      claimed = true;
      return response({ state: completed ? "complete" : "claimed", conversationId: chat, attempt });
    }
    if (path.endsWith("/messages")) {
      if (req.method === "PATCH") {
        claimed = false;
        return new Response(null, { status: 204 });
      }
      return response([]);
    }
    if (path.includes("/ai/run/")) {
      assert.equal(req.headers.get("authorization"), "Bearer test-only");
      if (path.includes("/llama-")) {
        plans++;
        if (providerFails) return new Response(null, { status: 429 });
        return response({
          success: true,
          result: {
            response: {
              action: "generate",
              reply: "Your scarf",
              instruction: "Red scarf with ducks",
              source: null,
            },
          },
        });
      }
      assert.ok(path.endsWith("/flux-1-schnell"));
      images++;
      return response({ success: true, result: { image: "/9j/2Q==" } });
    }
    if (path.includes("/storage/v1/object/chat-images/")) {
      assert.ok(path.endsWith(user + "/" + chat + "/" + attempt + ".jpg"));
      uploads++;
      return response({ Key: path });
    }
    if (path.endsWith("/rpc/finish_chat_turn")) {
      const data = await req.json();
      assert.equal(data.p_user, user);
      assert.equal(data.p_request, request);
      assert.equal(data.p_path, user + "/" + chat + "/" + attempt + ".jpg");
      completed = true;
      return new Response(null, { status: 204 });
    }
    throw new Error("Unexpected test request " + path);
  };
  const body = { message: "I want a red scarf with ducks", requestId: request };
  function invoke(payload: unknown, auth = token) {
    return edge.fetch(
      new Request("https://local.invalid/generate_image", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(auth ? { Authorization: "Bearer " + auth } : {}) },
        body: JSON.stringify(payload),
      }),
    );
  }
  try {
    assert.equal((await invoke(body, "")).status, 401);
    assert.equal((await invoke(body, "sb_publishable_fixture")).status, 401);
    assert.equal((await invoke({ message: "invalid request" })).status, 400);
    assert.equal((await invoke({ ...body, conversationId: "other" })).status, 400);
    const legacy = await invoke({ prompt: "A crochet scarf" });
    assert.deepEqual(await legacy.json(), { result: { image: "/9j/2Q==" } });
    const fail = await invoke(body);
    assert.equal(fail.status, 429);
    assert.equal((await fail.json()).conversationId, chat);
    assert.equal(claimed, false);
    providerFails = false;
    const retry = await invoke({ ...body, conversationId: chat });
    assert.equal(retry.status, 200, await retry.clone().text());
    assert.equal(completed, true);
    assert.equal((await invoke(body)).status, 200);
    assert.deepEqual({ plans, images, uploads }, { plans: 2, images: 2, uploads: 1 });
  } finally {
    globalThis.fetch = previousFetch;
    for (const name of Object.keys(env)) Deno.env.delete(name);
  }
});
