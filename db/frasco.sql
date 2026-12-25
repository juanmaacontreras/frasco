-- Frasco: one game at a time. Nobody touches the tables: everything goes through these functions.
-- Lives in the Supabase project of Sanjos with its own names; it reads nothing from it.
-- Safe to run again: it keeps the answers.

create table if not exists public.frasco_game (
  id int primary key default 1 check (id = 1),
  key_hash text not null,                       -- sha256 of the presenter's key
  slide int not null default 0,
  step int not null default 0,
  phase text not null default 'number' check (phase in ('number', 'wait', 'word')),
  real_count int check (real_count between 1 and 1000000),
  rev int not null default 0,                   -- goes up when the slide changes
  game int not null default 1                   -- goes up on reset, so the phones forget what they sent
);
create table if not exists public.frasco_answers (
  device text primary key check (length(device) between 8 and 64),
  name text not null default '' check (length(name) <= 24),
  guess int check (guess between 1 and 1000000),
  word text check (length(word) <= 40),
  no_guess boolean not null default false,      -- taken off the screen by the presenter
  no_word boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.frasco_game enable row level security;
alter table public.frasco_answers enable row level security;
revoke all on public.frasco_game, public.frasco_answers from public, anon, authenticated;

-- What the phones may know: which question is open. Never the real number nor what others said.
create or replace function public.frasco_state() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('phase', phase, 'game', game) from frasco_game where id = 1
$$;

create or replace function public.frasco_open(p_phase text) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from frasco_game where phase = p_phase) then raise exception 'closed'; end if;
  if (select count(*) from frasco_answers) >= 200 then raise exception 'full'; end if;
end $$;

create or replace function public.frasco_number(p_device text, p_name text, p_guess int) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform frasco_open('number');
  if length(trim(p_name)) = 0 or p_guess is null then raise exception 'empty'; end if;
  insert into frasco_answers (device, name, guess) values (p_device, left(trim(p_name), 24), p_guess)
  on conflict (device) do update set name = excluded.name, guess = excluded.guess;
end $$;

create or replace function public.frasco_word(p_device text, p_word text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform frasco_open('word');
  if length(trim(p_word)) = 0 then raise exception 'empty'; end if;
  insert into frasco_answers (device, word) values (p_device, left(trim(p_word), 40))
  on conflict (device) do update set word = excluded.word;
end $$;

-- ------------------------------------------------------------ the presenter (screen and control)

create or replace function public.frasco_key(p_key text) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not exists (select 1 from frasco_game where key_hash = encode(sha256(convert_to(p_key, 'utf8')), 'hex')) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end $$;

create or replace function public.frasco_host(p_key text) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  perform frasco_key(p_key);
  return (select json_build_object('slide', slide, 'step', step, 'rev', rev, 'game', game, 'real', real_count, 'answers',
    (select coalesce(json_agg(json_build_object('id', device, 'name', name, 'guess', guess, 'word', word,
      'noGuess', no_guess, 'noWord', no_word) order by created_at, device), '[]') from frasco_answers)) from frasco_game);
end $$;

create or replace function public.frasco_go(p_key text, p_slide int, p_step int, p_phase text) returns int
language plpgsql security definer set search_path = public as $$
begin
  perform frasco_key(p_key);
  update frasco_game set slide = p_slide, step = p_step, phase = p_phase, rev = rev + 1 where id = 1;
  return (select rev from frasco_game);
end $$;

create or replace function public.frasco_real(p_key text, p_real int) returns void
language plpgsql security definer set search_path = public as $$
begin perform frasco_key(p_key); update frasco_game set real_count = p_real where id = 1; end $$;

create or replace function public.frasco_add(p_key text, p_name text, p_guess int) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform frasco_key(p_key);
  insert into frasco_answers (device, name, guess) values ('papel-' || gen_random_uuid(), left(trim(p_name), 24), p_guess);
end $$;

create or replace function public.frasco_hide(p_key text, p_id text, p_what text, p_hide boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform frasco_key(p_key);
  update frasco_answers set no_guess = case when p_what = 'guess' then p_hide else no_guess end,
    no_word = case when p_what = 'word' then p_hide else no_word end where device = p_id;
end $$;

create or replace function public.frasco_reset(p_key text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform frasco_key(p_key);
  delete from frasco_answers where true;
  update frasco_game set slide = 0, step = 0, phase = 'number', real_count = null, rev = rev + 1, game = game + 1 where id = 1;
end $$;

do $$
declare f text;
begin
  foreach f in array array['frasco_open(text)', 'frasco_key(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array['frasco_state()', 'frasco_number(text,text,int)', 'frasco_word(text,text)', 'frasco_host(text)',
    'frasco_go(text,int,int,text)', 'frasco_real(text,int)', 'frasco_add(text,text,int)',
    'frasco_hide(text,text,text,boolean)', 'frasco_reset(text)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon', f);
  end loop;
end $$;
