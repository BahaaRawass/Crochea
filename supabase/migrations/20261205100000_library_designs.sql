-- Library: every design made with the AI generator or by customizing a product.
-- Anyone can see the Library, and (until accounts are added) anyone can add a design to it.
create table if not exists public."LibraryDesigns" (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('ai', 'custom')),
  title text not null check (char_length(title) between 1 and 80),
  image text not null check (char_length(image) between 1 and 2048),
  -- AI designs: what the person asked for.
  prompt text check (char_length(prompt) <= 500),
  -- Customized designs: the choices made.
  colors jsonb not null default '[]'::jsonb check (jsonb_typeof(colors) = 'array'),
  size text check (char_length(size) <= 40),
  yarn text check (char_length(yarn) <= 40),
  elements text check (char_length(elements) <= 200),
  product_id bigint references public."Products" (id) on delete set null,
  creator_name text not null default 'Guest' check (char_length(creator_name) between 1 and 60),
  ordered boolean not null default false,
  is_public boolean not null default true
);

comment on table public."LibraryDesigns" is 'Designs made with the AI generator or by customizing a product, shown on the Library page.';
comment on column public."LibraryDesigns".colors is 'Colours chosen, as [{"name": "Pink", "hex": "#f7a8c0"}].';

create index if not exists library_designs_created_at_idx on public."LibraryDesigns" (created_at desc) where is_public;
create index if not exists library_designs_product_id_idx on public."LibraryDesigns" (product_id);

alter table public."LibraryDesigns" enable row level security;

create policy "Anyone can see public library designs"
  on public."LibraryDesigns" for select
  to anon, authenticated
  using (is_public);

create policy "Anyone can add a design to the library"
  on public."LibraryDesigns" for insert
  to anon, authenticated
  with check (is_public);

grant select, insert on public."LibraryDesigns" to anon, authenticated;
