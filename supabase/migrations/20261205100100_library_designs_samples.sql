-- Sample designs so the Library is not empty (delete them once real designs come in).
insert into public."LibraryDesigns"
  (created_at, kind, title, image, prompt, colors, size, yarn, elements, product_id, ordered)
values
  (now() - interval '2 hours', 'ai', 'Red goose bag', '/images/library/red-goose-bag.webp',
   'I want a red bag with little white geese on it', '[]', null, null, null, null, true),
  (now() - interval '5 hours', 'custom', 'Classic red shoulder bag', '/images/library/red-shoulder-bag.webp',
   null, '[{"name":"Red","hex":"#c62839"}]', 'Medium', 'Cotton', null, null, true),
  (now() - interval '1 day', 'ai', 'Chunky brown clutch', '/images/library/chunky-brown-clutch.webp',
   'A chunky brown clutch for evenings out', '[]', null, null, null, 12, true),
  (now() - interval '1 day 3 hours', 'custom', 'Blush mini bag', '/images/library/blush-mini-bag.webp',
   null, '[{"name":"Pink","hex":"#f7a8c0"},{"name":"Cream","hex":"#f3e5c8"}]', 'Small', 'Acrylic', 'A satin bow on the handle', 23, true),
  (now() - interval '2 days', 'custom', 'Fuchsia striped tote', '/images/library/fuchsia-striped-tote.webp',
   null, '[{"name":"Fuchsia","hex":"#d81b6a"},{"name":"Rose","hex":"#f29bb2"},{"name":"White","hex":"#ffffff"}]', 'Large', 'Cotton', null, 24, true),
  (now() - interval '3 days', 'ai', 'Daisy night clutch', '/images/library/daisy-night-clutch.webp',
   'A navy clutch with one white daisy', '[]', null, null, null, 25, true),
  (now() - interval '4 days', 'custom', 'Berry wristlet', '/images/library/berry-wristlet.webp',
   null, '[{"name":"Berry","hex":"#b0225f"}]', 'Small', 'Mixed yarn', null, 26, true),
  (now() - interval '5 days', 'ai', 'Sage laptop bag', '/images/library/sage-laptop-bag.webp',
   'A soft sage green laptop bag with handles', '[]', null, null, null, 27, true);
