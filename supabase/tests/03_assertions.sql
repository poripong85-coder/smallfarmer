-- 작은 농사 — DB 규칙 회귀 검사
--
-- 여기서 지키는 것은 두 가지다.
--   1) RLS: 내 농장·작물·기록은 나만. 공개한 기록만 남이 본다.
--   2) 기록은 사진 또는 내용 중 하나만 있으면 저장된다 (명세 4장).
--
-- 2번은 실제로 한 번 깨진 적이 있다. supabase-js 는 insert 마다 트랜잭션이
-- 갈리기 때문에, 사진만 있는 기록이 사진이 붙기도 전에 거절됐다.
-- 그래서 아래 '사진만 있는 기록' 검사는 트랜잭션으로 묶지 않고
-- 앱과 똑같이 autocommit 으로 돌린다. 묶어서 돌리면 버그를 놓친다.
--
-- 기대대로 실패해야 하는 구문은 중첩 블록으로 감싸고, 예상한 SQLSTATE 만 잡는다.
-- 성공해버리면 09000 으로 raise 해서 어느 핸들러에도 안 잡히고 CI 가 깨진다.

\set ON_ERROR_STOP on
-- 통과한 검사는 조용히 지나가게 한다. 실패는 stderr 로 나오므로 그대로 보인다.
\o /dev/null

create or replace function assert(cond boolean, msg text) returns void
language plpgsql as $$
begin
  if not cond then
    raise exception 'ASSERT 실패: %', msg using errcode = 'triggered_action_exception';
  end if;
end $$;

grant execute on function assert(boolean, text) to authenticated;

-- 사용자 두 명. 트리거가 public.users 프로필을 만들어야 한다.
insert into auth.users (id, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', '{"name":"영자"}'),
  ('22222222-2222-2222-2222-222222222222', '{"name":"철수"}');

select assert(
  (select count(*) from public.users) = 2,
  '카카오 가입 시 프로필 행이 자동으로 만들어져야 한다'
);

-- ===========================================================================
-- 사용자 A
-- ===========================================================================
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

insert into farms (id, user_id, name, region, farm_type)
values ('aaaa0000-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111', '엄마네 밭', '충남 천안', '텃밭');

insert into crops (id, farm_id, crop_name, planted_at)
values ('cccc0000-0000-0000-0000-000000000001',
        'aaaa0000-0000-0000-0000-000000000001', '배추', current_date - 12);

insert into entries (id, user_id, crop_id, type, content, work_type, visibility) values
  ('eeee0000-0000-0000-0000-000000000001',
   '11111111-1111-1111-1111-111111111111',
   'cccc0000-0000-0000-0000-000000000001', 'diary', '비밀 기록', 'planted', 'private'),
  ('eeee0000-0000-0000-0000-000000000002',
   '11111111-1111-1111-1111-111111111111',
   'cccc0000-0000-0000-0000-000000000001', 'diary', '첫 배추 수확했어요', 'harvested', 'public');

select assert(
  (select count(*) from entries) = 2,
  'A 는 자기 기록을 전부 봐야 한다'
);

-- ===========================================================================
-- 사용자 B — 남의 농사
-- ===========================================================================
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';

select assert(
  (select count(*) from entries) = 1,
  'B 에게는 A 의 공개 기록 1건만 보여야 한다'
);

select assert(
  (select count(*) from entries where visibility = 'private') = 0,
  'B 에게 A 의 비공개 기록이 보이면 안 된다'
);

select assert(
  (select count(*) from crops) = 1,
  '공개 기록이 달린 작물은 피드용으로 이름이 보여야 한다'
);

do $$
begin
  insert into crops (farm_id, crop_name)
  values ('aaaa0000-0000-0000-0000-000000000001', '몰래고추');
  raise exception 'B 가 A 의 농장에 작물을 넣을 수 있었다'
    using errcode = 'triggered_action_exception';
exception when insufficient_privilege then null;
end $$;

do $$
begin
  insert into reactions (entry_id, user_id)
  values ('eeee0000-0000-0000-0000-000000000001',
          '22222222-2222-2222-2222-222222222222');
  raise exception 'B 가 A 의 비공개 기록에 반응을 달 수 있었다'
    using errcode = 'triggered_action_exception';
exception when insufficient_privilege then null;
end $$;

-- 공개 기록에는 반응할 수 있어야 한다
insert into reactions (entry_id, user_id)
values ('eeee0000-0000-0000-0000-000000000002',
        '22222222-2222-2222-2222-222222222222');

select assert(
  (select count(*) from reactions) = 1,
  '공개 기록에는 잘 키우셨어요 를 누를 수 있어야 한다'
);

do $$
declare removed int;
begin
  with d as (
    delete from entries
    where id = 'eeee0000-0000-0000-0000-000000000002' returning 1
  )
  select count(*) into removed from d;

  perform assert(removed = 0, 'B 가 A 의 기록을 지울 수 있었다');
end $$;

-- ===========================================================================
-- 기록 만들기 — 앱과 같은 경로(RPC). 트랜잭션으로 묶지 않는다.
-- ===========================================================================
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

-- 사진만 있고 내용이 없는 기록. 이게 한 번 깨졌던 경로다.
select assert(
  (select id from create_entry_with_images(
     'cccc0000-0000-0000-0000-000000000001', null, null, 'private', 'diary',
     array['https://example.supabase.co/storage/v1/object/public/crop-photos/users/1111/crops/cccc/a.jpg']
   )) is not null,
  '사진 한 장만 있어도 기록이 저장돼야 한다'
);

select assert(
  (select count(*) from entry_images) = 1,
  '기록에 사진이 실제로 붙어야 한다'
);

-- 내용만 있고 사진이 없는 기록
select assert(
  (select content from create_entry_with_images(
     'cccc0000-0000-0000-0000-000000000001', '물 줬어요', 'watered'
   )) = '물 줬어요',
  '내용만 있어도 기록이 저장돼야 한다'
);

-- 작업만 찍은 기록도 저장돼야 한다 (빠른 기록)
select assert(
  (select work_type from create_entry_with_images(
     'cccc0000-0000-0000-0000-000000000001', null, 'watered'
   ))::text = 'watered',
  '작업만 골라도 기록이 저장돼야 한다'
);

-- 사진도 내용도 작업도 없으면 막아야 한다.
-- 이 제약은 deferrable 이라 원래 커밋할 때 걸린다. 블록 안에서는 아직 커밋 전이라
-- set constraints all immediate 로 검사를 지금 돌려서 잡는다.
do $$
begin
  perform create_entry_with_images('cccc0000-0000-0000-0000-000000000001');
  set constraints all immediate;
  raise exception '사진도 내용도 작업도 없는 빈 기록이 저장됐다'
    using errcode = 'triggered_action_exception';
exception when raise_exception then null;
end $$;

-- 남의 작물에는 RPC 로도 못 쓴다
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';

do $$
begin
  perform create_entry_with_images(
    'cccc0000-0000-0000-0000-000000000001', '몰래 기록');
  raise exception 'B 가 A 의 작물에 기록을 남길 수 있었다'
    using errcode = 'triggered_action_exception';
exception when insufficient_privilege then null;
end $$;

-- ===========================================================================
-- 팔로우
-- ===========================================================================
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';

-- B 가 A 를 팔로우한다
insert into follows (follower_id, following_id)
values ('22222222-2222-2222-2222-222222222222',
        '11111111-1111-1111-1111-111111111111');

select assert(
  (select count(*) from follows) = 1,
  '팔로우가 저장돼야 한다'
);

do $$
begin
  insert into follows (follower_id, following_id)
  values ('22222222-2222-2222-2222-222222222222',
          '11111111-1111-1111-1111-111111111111');
  raise exception '같은 사람을 두 번 팔로우할 수 있었다'
    using errcode = 'triggered_action_exception';
exception when unique_violation then null;
end $$;

do $$
begin
  insert into follows (follower_id, following_id)
  values ('22222222-2222-2222-2222-222222222222',
          '22222222-2222-2222-2222-222222222222');
  raise exception '자기 자신을 팔로우할 수 있었다'
    using errcode = 'triggered_action_exception';
exception when check_violation then null;
end $$;

do $$
begin
  -- 남의 이름으로 팔로우를 만들 수 없다
  insert into follows (follower_id, following_id)
  values ('11111111-1111-1111-1111-111111111111',
          '22222222-2222-2222-2222-222222222222');
  raise exception 'B 가 A 의 이름으로 팔로우를 만들 수 있었다'
    using errcode = 'triggered_action_exception';
exception when insufficient_privilege then null;
end $$;

-- A 는 B 의 팔로우를 취소할 수 없다
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare removed int;
begin
  with d as (delete from follows returning 1)
  select count(*) into removed from d;
  perform assert(removed = 0, 'A 가 B 의 팔로우를 지울 수 있었다');
end $$;

-- 팔로워 수는 서로 보여야 한다
select assert(
  (select count(*) from follows) = 1,
  '팔로우 관계는 서로 볼 수 있어야 한다'
);

reset role;
\o
\echo ''
\echo '  ✅ DB 규칙 검사 통과'
\echo ''
