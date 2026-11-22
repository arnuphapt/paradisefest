create or replace function public.mark_gift_opened(p_slug text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.gifts
  set opened_at = now()
  where slug = p_slug
    and opened_at is null;
$$;

revoke execute on function public.mark_gift_opened(text) from public;
grant execute on function public.mark_gift_opened(text) to anon, authenticated;
