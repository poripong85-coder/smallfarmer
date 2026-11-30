-- 작은 농사 — Row Level Security
--
-- 원칙
--  * 내 농장/작물/기록은 나만 읽고 쓴다.
--  * visibility = 'public' 인 기록만 농사 이야기 피드에 공개된다.
--  * 교차 테이블 검사는 security definer 함수로 감싼다.
--    (정책 안에서 다른 테이블을 직접 조회하면 그 테이블의 정책이 다시 걸려
--     재귀가 생긴다.)

alter table users        enable row level security;
alter table farms        enable row level security;
alter table crops        enable row level security;
alter table entries      enable row level security;
alter table entry_images enable row level security;
alter table ai_answers   enable row level security;
alter table reactions    enable row level security;

-- ---------------------------------------------------------------------------
-- 소유권 판별 helper
-- ---------------------------------------------------------------------------
create or replace function is_my_crop(target_crop_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from crops c
    join farms f on f.id = c.farm_id
    where c.id = target_crop_id
      and f.user_id = auth.uid()
  );
$$;

create or replace function crop_has_public_entry(target_crop_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from entries e
    where e.crop_id = target_crop_id
      and e.visibility = 'public'
  );
$$;

create or replace function is_my_entry(target_entry_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from entries e
    where e.id = target_entry_id
      and e.user_id = auth.uid()
  );
$$;

-- 내 기록이거나, 공개된 기록이면 볼 수 있다.
create or replace function can_see_entry(target_entry_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from entries e
    where e.id = target_entry_id
      and (e.user_id = auth.uid() or e.visibility = 'public')
  );
$$;

create or replace function is_public_entry(target_entry_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from entries e
    where e.id = target_entry_id
      and e.visibility = 'public'
  );
$$;

-- ---------------------------------------------------------------------------
-- users
--  피드에 작성자 닉네임을 보여줘야 하므로 프로필은 로그인 사용자에게 열려 있다.
--  (이 테이블에는 닉네임/프로필이미지/지역만 있고 이메일 등은 auth.users 에 남는다.)
-- ---------------------------------------------------------------------------
create policy "프로필은 로그인 사용자에게 공개"
  on users for select to authenticated
  using (true);

create policy "내 프로필만 생성"
  on users for insert to authenticated
  with check (id = auth.uid());

create policy "내 프로필만 수정"
  on users for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------------
-- farms — 전부 내 것만
-- ---------------------------------------------------------------------------
create policy "내 농장만 조회"
  on farms for select to authenticated
  using (user_id = auth.uid());

create policy "내 농장만 생성"
  on farms for insert to authenticated
  with check (user_id = auth.uid());

create policy "내 농장만 수정"
  on farms for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "내 농장만 삭제"
  on farms for delete to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- crops
--  공개 기록이 하나라도 달린 작물은 피드에서 작물명을 보여줘야 하므로 읽기를 연다.
-- ---------------------------------------------------------------------------
create policy "내 작물 또는 공개 기록이 있는 작물 조회"
  on crops for select to authenticated
  using (is_my_crop(id) or crop_has_public_entry(id));

create policy "내 농장에만 작물 생성"
  on crops for insert to authenticated
  with check (
    exists (select 1 from farms f where f.id = farm_id and f.user_id = auth.uid())
  );

create policy "내 작물만 수정"
  on crops for update to authenticated
  using (is_my_crop(id))
  with check (
    exists (select 1 from farms f where f.id = farm_id and f.user_id = auth.uid())
  );

create policy "내 작물만 삭제"
  on crops for delete to authenticated
  using (is_my_crop(id));

-- ---------------------------------------------------------------------------
-- entries
-- ---------------------------------------------------------------------------
create policy "내 기록 또는 공개 기록 조회"
  on entries for select to authenticated
  using (user_id = auth.uid() or visibility = 'public');

create policy "내 작물에만 기록 생성"
  on entries for insert to authenticated
  with check (
    user_id = auth.uid()
    and (crop_id is null or is_my_crop(crop_id))
  );

create policy "내 기록만 수정"
  on entries for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (crop_id is null or is_my_crop(crop_id))
  );

create policy "내 기록만 삭제"
  on entries for delete to authenticated
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- entry_images
-- ---------------------------------------------------------------------------
create policy "볼 수 있는 기록의 사진만 조회"
  on entry_images for select to authenticated
  using (can_see_entry(entry_id));

create policy "내 기록에만 사진 추가"
  on entry_images for insert to authenticated
  with check (is_my_entry(entry_id));

create policy "내 기록의 사진만 삭제"
  on entry_images for delete to authenticated
  using (is_my_entry(entry_id));

-- ---------------------------------------------------------------------------
-- ai_answers — 질문 기록에 붙는다. 기록을 볼 수 있으면 답변도 볼 수 있다.
-- ---------------------------------------------------------------------------
create policy "볼 수 있는 기록의 AI 답변만 조회"
  on ai_answers for select to authenticated
  using (can_see_entry(entry_id));

create policy "내 기록에만 AI 답변 저장"
  on ai_answers for insert to authenticated
  with check (is_my_entry(entry_id));

-- ---------------------------------------------------------------------------
-- reactions — 공개 기록에만 누를 수 있다.
-- ---------------------------------------------------------------------------
create policy "볼 수 있는 기록의 반응만 조회"
  on reactions for select to authenticated
  using (can_see_entry(entry_id));

create policy "공개 기록에만 내 반응 추가"
  on reactions for insert to authenticated
  with check (user_id = auth.uid() and is_public_entry(entry_id));

create policy "내 반응만 취소"
  on reactions for delete to authenticated
  using (user_id = auth.uid());
