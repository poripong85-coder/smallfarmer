-- 팔로우 — 다른 사람의 농장을 구독한다.
--
-- 친구농장은 아무 공개 기록이나 쏟아지는 곳이 아니라
-- 내가 팔로우한 농장의 일지가 모이는 곳이다.
-- 둘러보기에서 새 농장을 찾아 팔로우하면 피드에 들어온다.

create table follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references users (id) on delete cascade,
  following_id uuid not null references users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, following_id),
  -- 자기 자신은 팔로우하지 않는다
  constraint follows_not_self check (follower_id <> following_id)
);

create index follows_follower_idx on follows (follower_id);
create index follows_following_idx on follows (following_id);

alter table follows enable row level security;

-- 팔로워 수를 서로 볼 수 있어야 하므로 조회는 열어둔다.
create policy "팔로우 관계는 로그인 사용자에게 공개"
  on follows for select to authenticated
  using (true);

create policy "내가 하는 팔로우만 추가"
  on follows for insert to authenticated
  with check (follower_id = auth.uid());

create policy "내가 한 팔로우만 취소"
  on follows for delete to authenticated
  using (follower_id = auth.uid());
