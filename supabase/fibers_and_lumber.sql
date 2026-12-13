-- STEP 1 (read-only): inspect the materials table so the insert matches your schema.
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'materials'
order by ordinal_position;

-- Any CHECK constraints that might restrict variant / subcategory values:
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where contype = 'c'
  and conrelid::regclass::text in ('materials', 'material_listings', 'material_buy_orders');

-- See how an existing material looks (e.g. a Cloth entry):
select * from public.materials where subcategory = 'Cloth' limit 3;

-- STEP 2: add the Fibers category entries.
-- Assumes materials(name, subcategory) with an auto-generated id. If STEP 1 shows
-- other NOT NULL columns, add them to the column list.
insert into public.materials (name, subcategory)
select v.name, 'Fibers'
from (values
  ('Frizzy Fibers (Zenganne)'),
  ('Shimmering Fibers (Imperial Weave)'),
  ('Titanese Fibers (Titanese)')
) as v(name)
where not exists (
  select 1 from public.materials m where m.name = v.name and m.subcategory = 'Fibers'
);

-- STEP 3: confirm they show up in the stats view the site reads.
select * from public.material_price_stats where subcategory = 'Fibers';
