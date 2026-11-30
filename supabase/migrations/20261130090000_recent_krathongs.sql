-- Shared river for the krathong gift: recent krathongs as display data only.
-- Never returns slugs (so nobody can open someone else's gift link from the river).
-- The wish (gifts.message) is returned only when its sender opted in (payload.showWish = true);
-- otherwise message is null. Not applied automatically: needs per-migration confirmation.

create or replace function public.recent_krathongs(p_limit int default 24)
returns table (
  payload jsonb,
  sender_name text,
  message text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    g.payload,
    g.sender_name,
    case when g.payload -> 'showWish' = 'true'::jsonb then g.message else null end as message
  from public.gifts as g
  where g.type = 'krathong'
    and g.created_at > now() - interval '7 days'
  order by g.created_at desc
  limit least(greatest(coalesce(p_limit, 24), 1), 48);
$$;

revoke execute on function public.recent_krathongs(int) from public;
grant execute on function public.recent_krathongs(int) to anon, authenticated;
