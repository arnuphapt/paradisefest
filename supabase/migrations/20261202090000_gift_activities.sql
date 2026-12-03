-- Review and apply to paradisefest only. This migration is prepared, not executed by Codex.
begin;

alter table public.gifts drop constraint gifts_type_check;
alter table public.gifts add constraint gifts_type_check check (
  type in ('bouquet', 'krathong', 'tarot', 'xmas', 'booth', 'deeptalk', 'cake', 'crochet', 'ask', 'couple-cards')
);

create table public.gift_invitation_answers (
  gift_id uuid primary key references public.gifts(id) on delete cascade,
  answer text not null check (answer in ('yes', 'no')),
  answered_at timestamptz not null default now()
);
alter table public.gift_invitation_answers enable row level security;
revoke all on public.gift_invitation_answers from public, anon, authenticated;

create or replace function public.answer_invitation(p_slug text, p_answer text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_answer text;
begin
  if p_answer not in ('yes', 'no') then raise exception 'Invalid answer'; end if;
  select id into v_id from public.gifts where slug = p_slug and type = 'ask';
  if v_id is null then raise exception 'Gift not found'; end if;
  insert into public.gift_invitation_answers(gift_id, answer) values (v_id, p_answer) on conflict (gift_id) do nothing;
  select answer into v_answer from public.gift_invitation_answers where gift_id = v_id;
  return v_answer;
end $$;
revoke all on function public.answer_invitation(text, text) from public;
grant execute on function public.answer_invitation(text, text) to anon, authenticated;

create or replace function public.invitation_answer(p_slug text)
returns text language sql stable security definer set search_path = '' as $$
  select a.answer from public.gift_invitation_answers a join public.gifts g on g.id = a.gift_id
  where g.slug = p_slug and g.type = 'ask';
$$;
revoke all on function public.invitation_answer(text) from public;
grant execute on function public.invitation_answer(text) to anon, authenticated;

create table public.gift_couple_sessions (
  gift_id uuid primary key references public.gifts(id) on delete cascade,
  -- Random browser tokens are stored as fingerprints and never returned by the RPC.
  players text[] not null default '{}',
  round_number integer not null default 0 check (round_number between 0 and 8),
  answers jsonb not null default '{}'::jsonb,
  check (cardinality(players) <= 2)
);
alter table public.gift_couple_sessions enable row level security;
revoke all on public.gift_couple_sessions from public, anon, authenticated;

create or replace function public.couple_game(
  p_slug text, p_token uuid, p_action text, p_current integer default 0,
  p_self integer default 0, p_guess integer default 0
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid; v_total integer; v_role integer; v_fingerprint text;
  v_room public.gift_couple_sessions%rowtype;
  v_pair jsonb; v_both boolean; v_history jsonb := '[]'::jsonb; v_index integer;
begin
  if p_token is null or p_action not in ('join', 'state', 'answer', 'next') then
    return jsonb_build_object('error', 'ข้อมูลเกมไม่ถูกต้อง');
  end if;
  select id, jsonb_array_length(payload->'questionIds') into v_id, v_total
    from public.gifts where slug = p_slug and type = 'couple-cards';
  if v_id is null or v_total not between 1 and 8 then return jsonb_build_object('error', 'ไม่พบเกมนี้'); end if;
  if p_action = 'join' then
    insert into public.gift_couple_sessions(gift_id) values (v_id) on conflict (gift_id) do nothing;
  end if;
  select * into v_room from public.gift_couple_sessions where gift_id = v_id for update;
  if not found then return jsonb_build_object('error', 'เข้าร่วมเกมก่อนนะ'); end if;
  v_fingerprint := pg_catalog.md5(p_token::text);
  v_role := array_position(v_room.players, v_fingerprint);
  if v_role is null and p_action = 'join' and cardinality(v_room.players) < 2 then
    update public.gift_couple_sessions set players = array_append(players, v_fingerprint)
      where gift_id = v_id returning * into v_room;
    v_role := cardinality(v_room.players);
  end if;
  if v_role is null then return jsonb_build_object('error', 'เกมนี้มีผู้เล่นครบสองคนแล้ว'); end if;
  v_pair := coalesce(v_room.answers->(v_room.round_number::text), '[null,null]'::jsonb);
  if p_action = 'answer' then
    if cardinality(v_room.players) < 2 then return jsonb_build_object('error', 'รออีกคนเข้ามาก่อนนะ'); end if;
    if p_self is null or p_guess is null or p_self not between 0 and 3 or p_guess not between 0 and 3 then return jsonb_build_object('error', 'คำตอบไม่ถูกต้อง'); end if;
    if v_room.round_number < v_total and p_current = v_room.round_number and v_pair->(v_role-1) = 'null'::jsonb then
      v_pair := jsonb_set(v_pair, array[(v_role-1)::text], jsonb_build_object('self', p_self, 'guess', p_guess));
      update public.gift_couple_sessions set answers = jsonb_set(answers, array[round_number::text], v_pair, true)
        where gift_id = v_id returning * into v_room;
    end if;
  end if;
  v_both := v_pair->0 <> 'null'::jsonb and v_pair->1 <> 'null'::jsonb;
  if p_action = 'next' and p_current = v_room.round_number and v_both and v_room.round_number < v_total then
    update public.gift_couple_sessions set round_number = round_number + 1 where gift_id = v_id returning * into v_room;
    v_pair := coalesce(v_room.answers->(v_room.round_number::text), '[null,null]'::jsonb);
    v_both := false;
  end if;
  if v_room.round_number > 0 then
    for v_index in 0..v_room.round_number-1 loop v_history := v_history || jsonb_build_array(v_room.answers->(v_index::text)); end loop;
  end if;
  return jsonb_build_object(
    'role', v_role-1, 'joined', cardinality(v_room.players), 'current', v_room.round_number,
    'total', v_total, 'submitted', v_pair->(v_role-1) <> 'null'::jsonb,
    'partnerSubmitted', v_pair->(2-v_role) <> 'null'::jsonb,
    -- A player's answers stay hidden until BOTH participants have committed.
    'answers', case when v_both then v_pair else null end,
    'history', v_history, 'finished', v_room.round_number >= v_total
  );
end $$;
revoke all on function public.couple_game(text, uuid, text, integer, integer, integer) from public;
grant execute on function public.couple_game(text, uuid, text, integer, integer, integer) to anon, authenticated;

commit;
