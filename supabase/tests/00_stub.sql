-- Supabase 환경을 흉내낸 최소 스텁.
--
-- 마이그레이션은 auth / storage 스키마와 auth.uid() 에 기대고 있는데,
-- 이건 Supabase 가 깔아주는 것이라 맨 Postgres 에는 없다.
-- CI 에서 마이그레이션을 실제로 적용해보기 위해 그 부분만 흉내낸다.
-- 운영 DB 에는 절대 넣지 않는다.

create schema if not exists auth;
create schema if not exists storage;
create extension if not exists "pgcrypto";

create table auth.users (
  id uuid primary key default gen_random_uuid(),
  raw_user_meta_data jsonb default '{}'::jsonb
);

-- Supabase 는 JWT 의 sub 를 돌려준다. 여기서는 세션 설정으로 흉내낸다.
create or replace function auth.uid() returns uuid
language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;

create table storage.buckets (
  id text primary key,
  name text,
  public boolean,
  file_size_limit bigint,
  allowed_mime_types text[]
);

create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text,
  name text,
  owner uuid
);
alter table storage.objects enable row level security;

create or replace function storage.foldername(name text) returns text[]
language sql immutable
as $$ select string_to_array(regexp_replace(name, '/[^/]*$', ''), '/') $$;

-- 역할은 클러스터 전역이라 재실행을 대비해 있으면 넘어간다.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon;
  end if;
end $$;

-- Supabase 가 기본으로 주는 권한
grant usage on schema auth to authenticated, anon;
grant execute on function auth.uid() to authenticated, anon;
