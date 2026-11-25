
create type public.app_role as enum ('admin','customer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  email text not null unique,
  no_hp text not null unique,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;

create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid());

create or replace function public.is_contact_taken(_email text, _phone text)
returns text language sql stable security definer set search_path = public
as $$
  select case
    when exists(select 1 from public.profiles where lower(email)=lower(trim(_email))) then 'email'
    when exists(select 1 from public.profiles where no_hp=trim(_phone)) then 'phone'
    else null end
$$;
grant execute on function public.is_contact_taken(text,text) to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, nama, email, no_hp)
  values (new.id, coalesce(new.raw_user_meta_data->>'nama',''), new.email, coalesce(new.raw_user_meta_data->>'no_hp', new.id::text));
  insert into public.user_roles (user_id, role) values (new.id, 'customer');
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.outlets (
  id uuid primary key default gen_random_uuid(),
  nama_outlet text not null,
  alamat text not null,
  no_telp text not null,
  jam_buka time not null default '10:00',
  jam_tutup time not null default '21:00',
  status text not null default 'aktif' check (status in ('aktif','nonaktif')),
  created_at timestamptz not null default now()
);
create table public.services (
  id uuid primary key default gen_random_uuid(),
  nama_layanan text not null,
  harga numeric not null check (harga >= 0),
  durasi_menit int not null check (durasi_menit > 0),
  deskripsi text,
  created_at timestamptz not null default now()
);
create table public.capsters (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  nama_capster text not null,
  no_hp text not null,
  status text not null default 'aktif' check (status in ('aktif','nonaktif')),
  created_at timestamptz not null default now()
);
create table public.capster_schedules (
  id uuid primary key default gen_random_uuid(),
  capster_id uuid not null references public.capsters(id) on delete cascade,
  tanggal date not null,
  jam_mulai time not null,
  jam_selesai time not null,
  tersedia boolean not null default true,
  check (jam_selesai > jam_mulai)
);
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  outlet_id uuid not null references public.outlets(id),
  service_id uuid not null references public.services(id),
  capster_id uuid not null references public.capsters(id),
  tanggal_booking date not null,
  jam_booking time not null,
  status text not null default 'Menunggu' check (status in ('Menunggu','Dikonfirmasi','Selesai','Dibatalkan')),
  total_harga numeric not null default 0,
  catatan text,
  created_at timestamptz not null default now()
);
create unique index bookings_slot_unique on public.bookings (capster_id, tanggal_booking, jam_booking) where status <> 'Dibatalkan';

grant select on public.outlets, public.services, public.capsters, public.capster_schedules to anon, authenticated;
grant insert, update, delete on public.outlets, public.services, public.capsters, public.capster_schedules to authenticated;
grant select, insert, update on public.bookings to authenticated;
grant select on public.bookings to anon;
grant all on public.outlets, public.services, public.capsters, public.capster_schedules, public.bookings to service_role;

alter table public.outlets enable row level security;
alter table public.services enable row level security;
alter table public.capsters enable row level security;
alter table public.capster_schedules enable row level security;
alter table public.bookings enable row level security;

create policy "public read" on public.outlets for select using (true);
create policy "public read" on public.services for select using (true);
create policy "public read" on public.capsters for select using (true);
create policy "public read" on public.capster_schedules for select using (true);
create policy "admin write" on public.outlets for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.services for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.capsters for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin write" on public.capster_schedules for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create policy "own or admin read" on public.bookings for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "customer create" on public.bookings for insert to authenticated with check (user_id = auth.uid() and status = 'Menunggu');
create policy "own or admin update" on public.bookings for update to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

-- taken slots, without personal data
create or replace function public.taken_slots(_capster uuid, _date date)
returns table(jam time, durasi int) language sql stable security definer set search_path = public
as $$ select b.jam_booking, s.durasi_menit from public.bookings b join public.services s on s.id=b.service_id
  where b.capster_id=_capster and b.tanggal_booking=_date and b.status <> 'Dibatalkan' $$;
grant execute on function public.taken_slots(uuid,date) to anon, authenticated;

create or replace function public.validate_booking()
returns trigger language plpgsql security definer set search_path = public
as $$
declare dur int; price numeric; is_admin boolean := public.has_role(auth.uid(),'admin');
begin
  if tg_op = 'UPDATE' then
    if not is_admin then
      if new.status <> 'Dibatalkan' or old.status not in ('Menunggu','Dikonfirmasi') then
        raise exception 'Customers can only cancel pending or confirmed bookings';
      end if;
      if (new.capster_id, new.tanggal_booking, new.jam_booking, new.service_id, new.user_id) is distinct from
         (old.capster_id, old.tanggal_booking, old.jam_booking, old.service_id, old.user_id) then
        raise exception 'Booking details cannot be changed';
      end if;
    end if;
    return new;
  end if;
  select durasi_menit, harga into dur, price from public.services where id = new.service_id;
  new.total_harga := price;
  if new.tanggal_booking < current_date then raise exception 'Date must be today or later'; end if;
  if not exists (select 1 from public.capsters c join public.outlets o on o.id=c.outlet_id
     where c.id=new.capster_id and c.outlet_id=new.outlet_id and c.status='aktif' and o.status='aktif') then
    raise exception 'Capster not available at this outlet';
  end if;
  if not exists (select 1 from public.capster_schedules cs where cs.capster_id=new.capster_id
     and cs.tanggal=new.tanggal_booking and cs.tersedia
     and new.jam_booking >= cs.jam_mulai and (new.jam_booking + make_interval(mins=>dur)) <= cs.jam_selesai) then
    raise exception 'Selected time is outside the capster schedule';
  end if;
  if exists (select 1 from public.bookings b join public.services s on s.id=b.service_id
     where b.capster_id=new.capster_id and b.tanggal_booking=new.tanggal_booking and b.status<>'Dibatalkan'
     and new.jam_booking < b.jam_booking + make_interval(mins=>s.durasi_menit)
     and b.jam_booking < new.jam_booking + make_interval(mins=>dur)) then
    raise exception 'This time slot is already booked';
  end if;
  return new;
end; $$;
create trigger bookings_validate before insert or update on public.bookings for each row execute function public.validate_booking();

insert into public.outlets (nama_outlet, alamat, no_telp, jam_buka, jam_tutup) values
 ('OMNIQUE Senopati','Jl. Senopati No. 21, Jakarta Selatan','021-555-0101','10:00','21:00'),
 ('OMNIQUE Dago','Jl. Ir. H. Juanda No. 88, Bandung','022-555-0202','10:00','21:00'),
 ('OMNIQUE Seminyak','Jl. Kayu Aya No. 7, Bali','0361-555-0303','11:00','22:00');
insert into public.services (nama_layanan, harga, durasi_menit, deskripsi) values
 ('Signature Cut',150000,45,'Consultation, precision cut, hot towel and styling.'),
 ('Skin Fade',175000,60,'Seamless fade finished with straight-razor detailing.'),
 ('Royal Shave',120000,30,'Traditional hot-towel straight-razor shave.'),
 ('Beard Sculpt',90000,30,'Beard shaping, line-up and conditioning oil.'),
 ('The OMNIQUE Ritual',300000,90,'Cut, shave, facial and scalp massage.');
insert into public.capsters (outlet_id, nama_capster, no_hp)
 select id, n, '0812000' || row_number() over () from public.outlets, unnest(array['Raka','Dimas']) n;
insert into public.capster_schedules (capster_id, tanggal, jam_mulai, jam_selesai)
 select c.id, d::date, '10:00','20:00' from public.capsters c, generate_series(current_date, current_date + 13, interval '1 day') d;
