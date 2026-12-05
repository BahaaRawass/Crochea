-- Crochet details shown on the Product Details page.
alter table public."Products"
  add column if not exists dimensions text,
  add column if not exists yarn text,
  add column if not exists yarn_weight text,
  add column if not exists hook_size text,
  add column if not exists stitches text[] not null default '{}',
  add column if not exists colors jsonb not null default '[]'::jsonb,
  add column if not exists weight_grams integer check (weight_grams > 0),
  add column if not exists making_time text,
  add column if not exists care text,
  add column if not exists customizable boolean not null default true,
  add column if not exists customization text,
  add column if not exists in_stock boolean not null default true;

comment on column public."Products".colors is 'Colours used, as [{"name": "Pink", "hex": "#f7a8c0"}].';
