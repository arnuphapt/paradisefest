-- Core gifts table for paradisefest
-- Note: No open SELECT or direct INSERT access for anon/authenticated on public.gifts;
-- gift creation goes through public.create_gift(...) (returning slug),
-- single-gift reads go through public.get_gift(p_slug), and home counters through public.gift_counts().

create table public.gifts (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  slug text unique not null default substr(replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 10),
  type text not null check (type in ('bouquet', 'krathong', 'tarot', 'xmas', 'booth', 'deeptalk')),
  payload jsonb not null default '{}'::jsonb,
  title text,
  message text,
  sender_name text,
  owner_id uuid references auth.users (id) on delete set null,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  opened_at timestamptz
);

-- Indexes: slug already has a unique index from the UNIQUE constraint.
create index gifts_owner_id_idx
  on public.gifts using btree (owner_id)
  where owner_id is not null;

create index gifts_type_idx
  on public.gifts using btree (type);

-- Row Level Security
alter table public.gifts enable row level security;

-- Direct table inserts are omitted because create_gift(...) enforces owner_id, is_public, and returns the slug.
revoke all on table public.gifts from public;
revoke all on table public.gifts from anon;
grant select, update, delete on table public.gifts to authenticated;
grant all on table public.gifts to service_role;

-- Owners can read, update, and delete only their own gifts.
create policy "Owners can view their own gifts"
  on public.gifts
  for select
  to authenticated
  using ((select auth.uid()) is not null and (select auth.uid()) = owner_id);

create policy "Owners can update their own gifts"
  on public.gifts
  for update
  to authenticated
  using ((select auth.uid()) is not null and (select auth.uid()) = owner_id)
  with check ((select auth.uid()) is not null and (select auth.uid()) = owner_id);

create policy "Owners can delete their own gifts"
  on public.gifts
  for delete
  to authenticated
  using ((select auth.uid()) is not null and (select auth.uid()) = owner_id);

-- Create a gift safely (validates type via table check, sets owner_id from auth.uid(), returns generated slug).
create or replace function public.create_gift(
  p_type text,
  p_payload jsonb default '{}'::jsonb,
  p_title text default null,
  p_message text default null,
  p_sender_name text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_slug text;
  v_attempts int := 0;
begin
  loop
    v_attempts := v_attempts + 1;
    v_slug := substr(replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 10);

    begin
      insert into public.gifts (
        slug,
        type,
        payload,
        title,
        message,
        sender_name,
        owner_id,
        is_public
      )
      values (
        v_slug,
        p_type,
        coalesce(p_payload, '{}'::jsonb),
        p_title,
        p_message,
        p_sender_name,
        (select auth.uid()),
        false
      );

      return v_slug;
    exception
      when unique_violation then
        if v_attempts >= 5 then
          raise;
        end if;
    end;
  end loop;
end;
$$;

revoke execute on function public.create_gift(text, jsonb, text, text, text) from public;
grant execute on function public.create_gift(text, jsonb, text, text, text) to anon, authenticated;

-- Read exactly one gift by exact slug without exposing a bulk SELECT policy to anon.
create or replace function public.get_gift(p_slug text)
returns table (
  id uuid,
  slug text,
  type text,
  payload jsonb,
  title text,
  message text,
  sender_name text,
  created_at timestamptz,
  opened_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    g.id,
    g.slug,
    g.type,
    g.payload,
    g.title,
    g.message,
    g.sender_name,
    g.created_at,
    g.opened_at
  from public.gifts as g
  where g.slug = p_slug
  limit 1;
$$;

revoke execute on function public.get_gift(text) from public;
grant execute on function public.get_gift(text) to anon, authenticated;

-- Return aggregate gift counts per type for home page counters (no row data exposed).
create or replace function public.gift_counts()
returns table (
  type text,
  total bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select g.type, count(*)::bigint as total
  from public.gifts as g
  group by g.type;
$$;

revoke execute on function public.gift_counts() from public;
grant execute on function public.gift_counts() to anon, authenticated;
