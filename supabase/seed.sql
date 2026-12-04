-- Home page content, matching the Figma "Home" design.
-- Product names keep the design's spelling.

insert into public."Products" (name, price, images, category_id) values
  ('Small Bags', 30, array['/images/products/small-bag.webp'], (select id from public."Categories" where name = 'Bags')),
  ('Plushies', 20, array['/images/products/bunny-plushie.webp'], (select id from public."Categories" where name = 'Plushies')),
  ('Baby Hat', 17, array['/images/products/baby-hat.webp'], (select id from public."Categories" where name = 'Accessories')),
  ('Goose Plushies', null, array['/images/products/goose-plushies.webp'], (select id from public."Categories" where name = 'Plushies')),
  ('AirPods Cover', null, array['/images/products/airpods-cover.webp'], (select id from public."Categories" where name = 'Accessories')),
  ('Trendy Jacket', null, array['/images/products/trendy-jacket.webp'], (select id from public."Categories" where name = 'Clothes')),
  ('Tablecolths', null, array['/images/products/tablecloths.webp'], (select id from public."Categories" where name = 'Home Decor')),
  ('Pink Bow Bag', 35, array['/images/products/pink-bow-bag.webp'], (select id from public."Categories" where name = 'Bags')),
  ('Ruffle Bag', 25, array['/images/products/ruffle-bag.webp'], (select id from public."Categories" where name = 'Bags')),
  ('Orchid Bag', 35, array['/images/products/orchid-bag.webp'], (select id from public."Categories" where name = 'Bags')),
  ('Fushsia Bag', 40, array['/images/products/fuchsia-bag.webp'], (select id from public."Categories" where name = 'Bags'));

insert into public."FeaturedProducts" (section, position, product_id)
select f.section, f.position, p.id
from (values
  ('best_seller', 1, 'Small Bags'), ('best_seller', 2, 'Plushies'), ('best_seller', 3, 'Baby Hat'), ('best_seller', 4, 'Plushies'),
  ('new_items', 1, 'Goose Plushies'), ('new_items', 2, 'AirPods Cover'), ('new_items', 3, 'Trendy Jacket'), ('new_items', 4, 'Tablecolths'),
  ('bags_arrivals', 1, 'Pink Bow Bag'), ('bags_arrivals', 2, 'Ruffle Bag'), ('bags_arrivals', 3, 'Orchid Bag'), ('bags_arrivals', 4, 'Fushsia Bag')
) as f(section, position, name)
join public."Products" p on p.name = f.name;

insert into public."HomeCategoryTiles" (position, title, image, category_id, link) values
  (1, 'Bags', '/images/categories/bags.webp', (select id from public."Categories" where name = 'Bags'), null),
  (2, 'Accessories', '/images/categories/accessories.webp', (select id from public."Categories" where name = 'Accessories'), null),
  (3, 'Home Decor', '/images/categories/home-decor.webp', (select id from public."Categories" where name = 'Home Decor'), null),
  (4, 'Custom Orders', '/images/categories/custom-orders.webp', null, '/customize');

insert into public."Reviews" (reviewer_name, avatar, rating, headline, body, is_featured) values
  ('Aya Hniyne', '/images/reviews/aya.webp', 5, 'Absolutely adorable!', 'I loved everything.', true),
  ('Sarah Kaisi', '/images/reviews/sarah.webp', 4, 'Even prettier in real life!', 'The details are beautiful.', true),
  ('Mhmd Samra', '/images/reviews/mhmd.webp', 4, 'Made with love', 'Such a cute handmade piece.', true);
