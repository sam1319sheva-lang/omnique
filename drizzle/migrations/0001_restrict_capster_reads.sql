
drop policy "public read" on public.capsters;
drop policy "public read" on public.capster_schedules;
revoke select on public.capsters, public.capster_schedules from anon;
create policy "signed-in read" on public.capsters for select to authenticated using (auth.uid() is not null);
create policy "signed-in read" on public.capster_schedules for select to authenticated using (auth.uid() is not null);
revoke select on public.capsters from authenticated;
grant select (id, outlet_id, nama_capster, status, created_at) on public.capsters to authenticated;

create or replace function public.admin_capster_phones()
returns table(id uuid, no_hp text) language sql stable security definer set search_path = public
as $$ select c.id, c.no_hp from public.capsters c where public.has_role(auth.uid(), 'admin') $$;
revoke execute on function public.admin_capster_phones() from public, anon;
grant execute on function public.admin_capster_phones() to authenticated;
