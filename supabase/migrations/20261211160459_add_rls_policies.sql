-- Fixes to the first migration (Supabase best practices)
alter function public.set_updated_at() set search_path = '';
create index on public.portion_units (user_id);
create index on public.stock_items (portion_unit_id);
create index on public.consumption_log (product_id);
create index on public.consumption_log (portion_unit_id);

-- products: read own rows + CREA reference data; write only own rows
create policy "Read own and reference products" on public.products
  for select to authenticated
  using (user_id = (select auth.uid()) or user_id is null);

create policy "Insert own products" on public.products
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Update own products" on public.products
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Delete own products" on public.products
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- portion_units: same as products, and the product must be visible to the user
create policy "Read own and reference portion units" on public.portion_units
  for select to authenticated
  using (user_id = (select auth.uid()) or user_id is null);

create policy "Insert own portion units" on public.portion_units
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.products p where p.id = portion_units.product_id)
  );

create policy "Update own portion units" on public.portion_units
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.products p where p.id = portion_units.product_id)
  );

create policy "Delete own portion units" on public.portion_units
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- stock_items: only own rows, pointing to visible products and portion units
create policy "Read own stock" on public.stock_items
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Insert own stock" on public.stock_items
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.products p where p.id = stock_items.product_id)
    and (stock_items.portion_unit_id is null
      or exists (select 1 from public.portion_units pu where pu.id = stock_items.portion_unit_id))
  );

create policy "Update own stock" on public.stock_items
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.products p where p.id = stock_items.product_id)
    and (stock_items.portion_unit_id is null
      or exists (select 1 from public.portion_units pu where pu.id = stock_items.portion_unit_id))
  );

create policy "Delete own stock" on public.stock_items
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- consumption_log: read, add and delete own entries; no updates (history is immutable)
create policy "Read own log" on public.consumption_log
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Insert own log entries" on public.consumption_log
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (consumption_log.product_id is null
      or exists (select 1 from public.products p where p.id = consumption_log.product_id))
  );

create policy "Delete own log entries" on public.consumption_log
  for delete to authenticated
  using (user_id = (select auth.uid()));