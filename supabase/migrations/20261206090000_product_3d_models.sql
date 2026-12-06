-- 3D models for "View in your room" (AR). A product with model_url gets the AR button.
-- model_url: .glb file (Android, web). model_ios_url: .usdz file (iPhone).
alter table public."Products"
  add column if not exists model_url text,
  add column if not exists model_ios_url text;

update public."Products"
set model_url = '/models/pink-crochet-tote.glb',
    model_ios_url = '/models/pink-crochet-tote.usdz'
where id = 24;
