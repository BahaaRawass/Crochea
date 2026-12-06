// In-memory PostgreSQL with minimal local auth/Storage fixtures. No hosted credentials.
import { PGlite } from "npm:@electric-sql/pglite@0.3.14";
import assert from "node:assert/strict";
Deno.test("chat ownership, saved history, completed replay and failed-turn recovery", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema storage;
      create function auth.uid() returns uuid language sql stable as
        'select nullif(current_setting(''request.jwt.claim.sub'',true),'''')::uuid';
      create table auth.users(id uuid primary key);
      create function storage.foldername(text) returns text[] language sql immutable as
        'select (string_to_array($1,''/''))[1:array_length(string_to_array($1,''/''),1)-1]';
      create table storage.objects(bucket_id text, name text);
      alter table storage.objects enable row level security;
      grant usage on schema auth,storage to authenticated;
      grant select on storage.objects to authenticated;
    `);
    await db.exec(
      await Deno.readTextFile(
        new URL("../migrations/20261205135958_persistent_ai_chat.sql", import.meta.url),
      ),
    );
    const owner = crypto.randomUUID(),
      other = crypto.randomUUID(),
      request = crypto.randomUUID(),
      second = crypto.randomUUID();
    await db.query("insert into auth.users values ($1),($2)", [owner, other]);
    async function signIn(id: string) {
      await db.exec("reset role; set role authenticated");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
    }
    async function begin(id: string, message: string, chat?: string) {
      const r = await db.query<{ turn: { conversationId: string; state: string; attempt: string } }>(
        "select public.begin_chat_turn($1,$2,$3) turn",
        [id, message, chat ?? null],
      );
      return r.rows[0].turn;
    }
    await signIn(owner);
    const first = await begin(request, "A red scarf with ducks");
    const chat = first.conversationId;
    assert.equal((await begin(request, "A red scarf with ducks")).state, "busy");
    await assert.rejects(begin(request, "Different request"));
    await assert.rejects(begin(second, "Turn out of order", chat));
    await assert.rejects(
      db.query("select public.finish_chat_turn($1,$2,$3,'forged')", [owner, request, first.attempt]),
    );
    await db.exec("reset role");
    const path = owner + "/" + chat + "/first.jpg";
    await db.query(
      "select public.finish_chat_turn($1,$2,$3,'Red scarf with ducks',$4,'red ducks scarf',null)",
      [owner, request, first.attempt, path],
    );
    const policy = await db.query<{ qual: string }>(
      "select qual from pg_policies where schemaname='storage' and policyname='Read own saved chat images'",
    );
    // Evaluate the installed Storage policy against a candidate object name.
    const visibleImage = () =>
      db.query(
        "select name from (values ('chat-images',$1::text)) as objects(bucket_id,name) where " +
          policy.rows[0].qual,
        [path],
      );
    await signIn(owner);
    assert.equal((await begin(request, "A red scarf with ducks")).state, "complete");
    const edit = await begin(second, "Make them turtles instead", chat);
    await db.exec("reset role");
    // Same compare-and-clear as the Edge Function on a failed provider call.
    await db.query("update public.messages set lease_until=null,attempt_id=null where attempt_id=$1", [
      edit.attempt,
    ]);
    await signIn(owner);
    const retry = await begin(second, "Make them turtles instead", chat);
    assert.notEqual(retry.attempt, edit.attempt);
    await db.exec("reset role");
    await assert.rejects(
      db.query("select public.finish_chat_turn($1,$2,$3,'stale reply')", [owner, second, edit.attempt]),
    );
    await db.query("select public.finish_chat_turn($1,$2,$3,'Turtle scarf',$4,'red scarf with turtles',1)", [
      owner,
      second,
      retry.attempt,
      owner + "/" + chat + "/edit.jpg",
    ]);
    await signIn(other);
    for (const table of ["public.conversations", "public.messages"]) {
      assert.equal((await db.query("select * from " + table)).rows.length, 0);
    }
    assert.equal((await visibleImage()).rows.length, 0);
    await assert.rejects(begin(crypto.randomUUID(), "Edit this", chat));
    await assert.rejects(
      db.query("insert into public.conversations(title,user_id) values ('fake',$1)", [owner]),
    );
    await signIn(owner);
    assert.equal((await visibleImage()).rows.length, 1);
    assert.equal((await db.query("select * from public.conversations")).rows.length, 1);
    assert.equal((await begin(second, "Make them turtles instead", chat)).state, "complete");
    const messages = await db.query<
      { role: string; image_number: number | null; source_image_number: number | null }
    >(
      "select role,image_number,source_image_number from public.messages order by id",
    );
    assert.deepEqual(messages.rows.map((m) => [m.role, m.image_number, m.source_image_number]), [
      ["user", null, null],
      ["assistant", 1, null],
      ["user", null, null],
      ["assistant", 2, 1],
    ]);
  } finally {
    await db.close();
  }
});
