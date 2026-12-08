-- Accounts for the Library, the cart and the wishlist.
--  * Everyone can view the Library; only signed-in people can add to it.
--    The creator's name and id come from their account (not from the browser).
--  * Shared pictures go to the public "designs" storage bucket, each person in
--    their own folder.
--  * The cart and wishlist belong to the signed-in person.

-- Library ------------------------------------------------------------------

alter table public."LibraryDesigns"
  add column if not exists user_id uuid references auth.users (id) on delete set null,
  add column if not exists description text;

alter table public."LibraryDesigns"
  add constraint "LibraryDesigns_title_length" check (char_length(btrim(title)) between 1 and 60),
  add constraint "LibraryDesigns_description_length" check (description is null or char_length(description) <= 300);

create index if not exists "LibraryDesigns_user_id_idx" on public."LibraryDesigns" (user_id);

update public."LibraryDesigns" set creator_name = 'Crochea' where user_id is null and creator_name = 'Guest';
alter table public."LibraryDesigns" alter column creator_name set default 'Crochea';

drop policy if exists "Anyone can add a design to the library" on public."LibraryDesigns";

create policy "Signed-in people can share their own designs"
  on public."LibraryDesigns" for insert to authenticated
  with check (is_public and user_id = (select auth.uid()));

create policy "People can remove their own designs"
  on public."LibraryDesigns" for delete to authenticated
  using (user_id = (select auth.uid()));

-- Fill in who shared it from their account, whatever the browser sent.
create or replace function public.library_design_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  shown_name text;
begin
  if me is null then
    raise exception 'Sign in to share a design';
  end if;

  if position('/storage/v1/object/public/designs/' || me::text || '/' in new.image) = 0 then
    raise exception 'The picture must be uploaded to your own designs folder';
  end if;

  select coalesce(
           nullif(btrim(u.display_name), ''),
           nullif(btrim(a.raw_user_meta_data ->> 'display_name'), ''),
           split_part(a.email, '@', 1),
           'Crochea friend')
    into shown_name
    from auth.users a
    left join public."Users" u on u.id = a.id
   where a.id = me;

  new.user_id := me;
  new.creator_name := coalesce(shown_name, 'Crochea friend');
  new.title := btrim(new.title);
  new.description := nullif(btrim(new.description), '');
  new.is_public := true;
  new.ordered := false;
  new.created_at := now();
  return new;
end;
$$;

revoke execute on function public.library_design_owner() from public, anon, authenticated;

create trigger "LibraryDesigns_owner"
  before insert on public."LibraryDesigns"
  for each row execute function public.library_design_owner();

-- Pictures of shared designs and custom orders ------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('designs', 'designs', true, 5242880, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

create policy "Upload designs to your own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'designs' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Remove designs from your own folder"
  on storage.objects for delete to authenticated
  using (bucket_id = 'designs' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Cart ----------------------------------------------------------------------

create table public."CartItems" (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- A shop product, or a custom piece from "Build Your Own Crochet".
  product_id bigint references public."Products" (id) on delete cascade,
  custom jsonb,
  quantity integer not null default 1 check (quantity between 1 and 99),
  selected boolean not null default true,
  created_at timestamptz not null default now(),
  constraint "CartItems_product_or_custom" check ((product_id is null) <> (custom is null)),
  constraint "CartItems_one_line_per_product" unique (user_id, product_id)
);

create index "CartItems_product_id_idx" on public."CartItems" (product_id);

alter table public."CartItems" enable row level security;

create policy "People see their own cart" on public."CartItems"
  for select to authenticated using (user_id = (select auth.uid()));
create policy "People add to their own cart" on public."CartItems"
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "People change their own cart" on public."CartItems"
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "People remove from their own cart" on public."CartItems"
  for delete to authenticated using (user_id = (select auth.uid()));

-- Wishlist ------------------------------------------------------------------

create table public."WishlistItems" (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  product_id bigint not null references public."Products" (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index "WishlistItems_product_id_idx" on public."WishlistItems" (product_id);

alter table public."WishlistItems" enable row level security;

create policy "People see their own wishlist" on public."WishlistItems"
  for select to authenticated using (user_id = (select auth.uid()));
create policy "People add to their own wishlist" on public."WishlistItems"
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "People remove from their own wishlist" on public."WishlistItems"
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public."CartItems" to authenticated;
grant select, insert, delete on public."WishlistItems" to authenticated;
