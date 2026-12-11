begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

-- Test data, inserted as the postgres superuser (RLS does not apply here)
insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com');

insert into public.products (id, user_id, name, energy_kcal, protein_g, carbs_g, fat_g, source) values
  ('aaaaaaaa-0000-0000-0000-000000000001', null, 'Mela', 52, 0.3, 14, 0.2, 'crea'),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Pasta Alice', 359, 13, 71, 2, 'manual'),
  ('aaaaaaaa-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', 'Pasta Bob', 359, 13, 71, 2, 'manual');

insert into public.stock_items (user_id, product_id, quantity, unit) values
  ('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-0000-0000-0000-000000000002', 2, 'package'),
  ('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-0000-0000-0000-000000000003', 1, 'package');

-- Act as Alice
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

select is((select count(*)::int from public.products), 2,
  'Alice sees her own product and CREA reference data');
select is((select count(*)::int from public.stock_items), 1,
  'Alice sees only her own stock');
select lives_ok(
  $$ insert into public.products (name, energy_kcal, protein_g, carbs_g, fat_g, source)
     values ('Yogurt', 60, 10, 4, 0, 'manual') $$,
  'Alice can add a product (user_id is filled in automatically)');
select throws_ok(
  $$ insert into public.products (user_id, name, energy_kcal, protein_g, carbs_g, fat_g, source)
     values ('22222222-2222-2222-2222-222222222222', 'Fake', 0, 0, 0, 0, 'manual') $$,
  '42501', null, 'Alice cannot add a product on behalf of Bob');
select throws_ok(
  $$ insert into public.stock_items (product_id, quantity, unit)
     values ('aaaaaaaa-0000-0000-0000-000000000003', 1, 'package') $$,
  '42501', null, 'Alice cannot put Bob''s product in her pantry');

-- These updates must silently affect zero rows
update public.products set name = 'Hacked' where user_id is null;
update public.stock_items set quantity = 99 where user_id = '22222222-2222-2222-2222-222222222222';

-- Act as a user who is not logged in
set local role anon;
select is((select count(*)::int from public.products), 0,
  'Anonymous users see no products');

-- Back to superuser to check what really happened
reset role;
select is((select name from public.products where id = 'aaaaaaaa-0000-0000-0000-000000000001'), 'Mela',
  'Alice could not change CREA reference data');
select is((select quantity from public.stock_items where user_id = '22222222-2222-2222-2222-222222222222'), 1.00::numeric,
  'Alice could not change Bob''s stock');

-- Account deletion cascades to the user's data (store requirement)
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
select is((select count(*)::int from public.products where user_id = '11111111-1111-1111-1111-111111111111'), 0,
  'Deleting Alice removes her products');
select is((select count(*)::int from public.products where user_id is null), 1,
  'CREA reference data survives account deletion');

select * from finish();
rollback;