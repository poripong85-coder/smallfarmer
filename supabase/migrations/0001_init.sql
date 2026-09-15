-- 작은 농사 (Small Farmer) — MVP v0.1 초기 스키마
-- 명세 13장 데이터베이스 구조를 그대로 옮긴 것.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- enums
-- ---------------------------------------------------------------------------
create type farm_type as enum ('텃밭', '주말농장', '마당', '베란다', '작은밭', '기타');
create type crop_status as enum ('growing', 'finished');
create type entry_type as enum ('diary', 'question');
create type entry_visibility as enum ('private', 'public');
create type reaction_type as enum ('good_job');
create type work_type as enum (
  'planted',      -- 심었어요
  'watered',      -- 물 줬어요
  'fertilized',   -- 비료 줬어요
  'pruned',       -- 가지쳤어요
  'flowered',     -- 꽃이 폈어요
  'fruited',      -- 열매가 열렸어요
  'harvested',    -- 수확했어요
  'problem',      -- 문제가 생겼어요
  'etc'           -- 기타
);

-- ---------------------------------------------------------------------------
-- users — auth.users 에 딸린 서비스 프로필
-- ---------------------------------------------------------------------------
create table users (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text,
  profile_image_url text,
  region text,
  created_at timestamptz not null default now()
);

-- 카카오 로그인 직후 프로필 행을 만들어 둔다.
-- 닉네임/지역은 온보딩에서 한 번만 받아 채운다.
create or replace function handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, nickname, profile_image_url)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'name', ''),
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_auth_user();

-- ---------------------------------------------------------------------------
-- farms
-- ---------------------------------------------------------------------------
create table farms (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  name text not null,
  region text,
  farm_type farm_type not null default '기타',
  created_at timestamptz not null default now()
);

create index farms_user_id_idx on farms (user_id);

-- ---------------------------------------------------------------------------
-- crops — 사용자가 실제로 키우는 작물
-- ---------------------------------------------------------------------------
create table crops (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references farms (id) on delete cascade,
  crop_name text not null,
  cover_image_url text,
  planted_at date,
  memo text,
  status crop_status not null default 'growing',
  created_at timestamptz not null default now()
);

create index crops_farm_id_idx on crops (farm_id);

-- ---------------------------------------------------------------------------
-- entries — 모든 농사 기록 (일기 + 질문)
-- ---------------------------------------------------------------------------
create table entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id) on delete cascade,
  crop_id uuid references crops (id) on delete cascade,
  type entry_type not null default 'diary',
  content text,
  work_type work_type,
  visibility entry_visibility not null default 'private',
  created_at timestamptz not null default now()
);

create index entries_crop_id_created_at_idx on entries (crop_id, created_at desc);
create index entries_user_id_created_at_idx on entries (user_id, created_at desc);
-- 공개 피드 조회용
create index entries_public_created_at_idx on entries (created_at desc)
  where visibility = 'public';

-- ---------------------------------------------------------------------------
-- entry_images
-- ---------------------------------------------------------------------------
create table entry_images (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references entries (id) on delete cascade,
  image_url text not null,
  created_at timestamptz not null default now()
);

create index entry_images_entry_id_idx on entry_images (entry_id);

-- 기록은 "사진 또는 내용" 중 하나만 있으면 저장된다 (명세 4장).
-- 둘 다 비어 있는 기록만 막는다.
create or replace function entry_has_photo_or_content()
returns trigger
language plpgsql
as $$
begin
  if coalesce(trim(new.content), '') = ''
     and not exists (select 1 from entry_images where entry_id = new.id) then
    raise exception '사진 또는 내용 중 하나는 필요합니다.';
  end if;
  return new;
end;
$$;

-- 이미지가 기록 이후에 insert 되므로 트랜잭션 끝에서 검사한다.
create constraint trigger entries_require_photo_or_content
  after insert on entries
  deferrable initially deferred
  for each row execute function entry_has_photo_or_content();

-- ---------------------------------------------------------------------------
-- ai_answers — 구조화된 AI 답변 (명세 6장)
-- ---------------------------------------------------------------------------
create table ai_answers (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references entries (id) on delete cascade,
  summary text not null,
  possible_causes_json jsonb not null default '[]'::jsonb,
  checks_json jsonb not null default '[]'::jsonb,
  actions_json jsonb not null default '[]'::jsonb,
  warning text,
  model text,
  created_at timestamptz not null default now()
);

create index ai_answers_entry_id_idx on ai_answers (entry_id);

-- ---------------------------------------------------------------------------
-- reactions — MVP 에서는 '잘 키우셨어요' 하나만
-- ---------------------------------------------------------------------------
create table reactions (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references entries (id) on delete cascade,
  user_id uuid not null references users (id) on delete cascade,
  reaction_type reaction_type not null default 'good_job',
  created_at timestamptz not null default now(),
  unique (entry_id, user_id, reaction_type)
);

create index reactions_entry_id_idx on reactions (entry_id);
