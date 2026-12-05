create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (length(title) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create index conversations_user_recent on public.conversations (user_id, updated_at desc, id);

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null,
  user_id uuid not null,
  request_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (length(content) between 1 and 4096),
  image_path text unique,
  image_number integer check (image_number > 0),
  image_description text,
  source_image_number integer,
  lease_until timestamptz,
  attempt_id uuid,
  created_at timestamptz not null default now(),
  foreign key (conversation_id, user_id) references public.conversations(id, user_id) on delete cascade,
  unique (user_id, request_id, role),
  unique (conversation_id, image_number),
  check ((image_path is null) = (image_number is null)),
  check (image_path is null or (role = 'assistant' and image_description is not null
    and split_part(image_path, '/', 1) = user_id::text and split_part(image_path, '/', 2) = conversation_id::text))
);
create index messages_conversation_history on public.messages (conversation_id, id);
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
revoke all on public.conversations, public.messages from public, anon, authenticated;
grant select on public.conversations, public.messages to authenticated;
grant select, update on public.messages to service_role;
create policy "Read own conversations" on public.conversations for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Read own messages" on public.messages for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Read own saved chat images" on storage.objects for select to authenticated
  using (bucket_id = 'chat-images' and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (select 1 from public.messages m where m.image_path = name and m.user_id = (select auth.uid())));

-- Claim one turn under the caller's JWT. The transaction also creates its first
-- conversation, so a lost HTTP response can be retried using the request ID alone.
create function public.begin_chat_turn(p_request uuid, p_message text, p_conversation uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  chat uuid := p_conversation;
  previous public.messages;
  attempt uuid := gen_random_uuid();
begin
  if actor is null or p_request is null or p_message is null or length(btrim(p_message)) not between 1 and 2048 then
    raise exception 'Invalid chat request' using errcode = '22023';
  end if;
  -- Serialize short claim transactions for this user, including first-message retries.
  perform pg_advisory_xact_lock(hashtextextended(actor::text, 0));
  select * into previous from public.messages
    where user_id = actor and request_id = p_request and role = 'user';
  if found then
    if previous.content <> p_message or (chat is not null and previous.conversation_id <> chat) then
      raise exception 'Request already used' using errcode = 'PT409';
    end if;
    chat := previous.conversation_id;
  end if;
  if chat is null then
    insert into public.conversations (user_id, title) values (actor, left(p_message, 100)) returning id into chat;
  else
    perform 1 from public.conversations where id = chat and user_id = actor for update;
    if not found then raise exception 'Conversation not found' using errcode = 'PT404'; end if;
  end if;
  if exists (select 1 from public.messages where user_id = actor and request_id = p_request and role = 'assistant') then
    return jsonb_build_object('state', 'complete', 'conversationId', chat);
  end if;
  if previous.lease_until > now() then
    return jsonb_build_object('state', 'busy', 'conversationId', chat);
  end if;
  if previous.id is null then
    if exists (select 1 from public.messages u where u.conversation_id = chat and u.role = 'user'
      and not exists (select 1 from public.messages a where a.user_id = actor and a.request_id = u.request_id and a.role = 'assistant')) then
      raise exception 'Retry the unfinished message first' using errcode = 'PT409';
    end if;
    insert into public.messages (conversation_id, user_id, request_id, role, content, attempt_id, lease_until)
    values (chat, actor, p_request, 'user', p_message, attempt, now() + interval '4 minutes');
  else
    update public.messages set attempt_id = attempt, lease_until = now() + interval '4 minutes' where id = previous.id;
  end if;
  update public.conversations set updated_at = now() where id = chat;
  return jsonb_build_object('state', 'claimed', 'conversationId', chat, 'attempt', attempt);
end $$;
revoke all on function public.begin_chat_turn(uuid,text,uuid) from public, anon;
grant execute on function public.begin_chat_turn(uuid,text,uuid) to authenticated;

-- Only the Edge Function can publish an assistant reply. Fence out stale workers.
create function public.finish_chat_turn(p_user uuid, p_request uuid, p_attempt uuid, p_reply text,
  p_path text default null, p_description text default null, p_source integer default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  chat uuid;
  image_no integer;
begin
  select conversation_id into chat from public.messages where user_id = p_user and request_id = p_request
    and role = 'user' and attempt_id = p_attempt for update;
  if not found then raise exception 'Turn is no longer claimed' using errcode = 'PT409'; end if;
  if p_path is not null then
    select coalesce(max(image_number), 0) + 1 into image_no from public.messages where conversation_id = chat;
  end if;
  insert into public.messages (conversation_id,user_id,request_id,role,content,image_path,image_number,image_description,source_image_number)
    values (chat,p_user,p_request,'assistant',p_reply,p_path,image_no,p_description,p_source);
  update public.messages set attempt_id = null, lease_until = null
    where user_id = p_user and request_id = p_request and role = 'user';
  update public.conversations set updated_at = now() where id = chat;
end $$;
revoke all on function public.finish_chat_turn(uuid,uuid,uuid,text,text,text,integer) from public, anon, authenticated;
grant execute on function public.finish_chat_turn(uuid,uuid,uuid,text,text,text,integer) to service_role;
