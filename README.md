# 작은 농사 (Small Farmer)

작은 농사를 짓는 사람들의 조언, 기록, 자랑이 모이는 곳.

작물을 등록하고, 매일의 농사를 사진과 한 줄로 기록하며,
문제가 생기면 사진으로 바로 물어볼 수 있는 생활 농사 서비스의 MVP(v0.1)입니다.

전문 농업인이 아니라 **부모님 세대의 소규모 농사 사용자**가 1차 사용자입니다.
그래서 글자와 버튼이 크고, 입력 항목이 적고, 아이콘만 쓰는 곳이 없습니다.

---

## 기술 스택

| 영역 | 선택 |
|---|---|
| Front | Next.js (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js Route Handler |
| DB | Supabase PostgreSQL (RLS) |
| Auth | Supabase Auth + Kakao OAuth |
| Storage | Supabase Storage |
| AI | Claude (Vision + 구조화된 출력) |
| Deploy | Vercel |

---

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Supabase 프로젝트 준비

1. [supabase.com](https://supabase.com) 에서 프로젝트를 만듭니다.
2. **SQL Editor** 에서 `supabase/migrations/` 안의 파일을 번호 순서대로 실행합니다.

   | 파일 | 내용 |
   |---|---|
   | `0001_init.sql` | 테이블, enum, 트리거 |
   | `0002_rls.sql` | Row Level Security 정책 |
   | `0003_storage.sql` | `crop-photos` 버킷과 접근 정책 |
   | `0004_create_entry_rpc.sql` | 기록+사진을 한 트랜잭션에 넣는 함수 |

   Supabase CLI 를 쓴다면 `supabase db push` 로도 됩니다.

3. **Authentication → Providers → Kakao** 를 켜고
   [Kakao Developers](https://developers.kakao.com) 에서 받은
   REST API 키와 Client Secret 을 넣습니다.
   Kakao 쪽 Redirect URI 에는 Supabase 가 알려주는 콜백 주소를 등록합니다.

4. **Authentication → URL Configuration** 의 Redirect URLs 에
   `http://localhost:3000/auth/callback` 과 배포 주소의
   `/auth/callback` 을 추가합니다.

### 3. 환경 변수

`.env.example` 을 `.env.local` 로 복사한 뒤 채웁니다.

```bash
cp .env.example .env.local
```

| 변수 | 설명 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `ANTHROPIC_API_KEY` | 사진 질문 기능에 쓰는 키 |
| `NEXT_PUBLIC_SITE_URL` | 배포 도메인 |

### 4. 실행

```bash
npm run dev       # 개발 서버
npm run build     # 프로덕션 빌드
npm run typecheck # 타입 검사
npm run lint      # 린트
npm run test:db   # 마이그레이션 + DB 규칙 검사 (psql 필요)
```

### 5. CI

`.github/workflows/ci.yml` 이 PR 과 `main` 푸시마다 두 가지를 돌립니다.

| 잡 | 하는 일 |
|---|---|
| 타입 검사 · 린트 · 빌드 | `npm ci` 후 `typecheck` → `lint` → `build` |
| 마이그레이션 · DB 규칙 | Postgres 16 을 띄워 마이그레이션을 적용하고 RLS 와 기록 규칙을 검사 |

두 번째 잡은 `supabase/tests/` 에 있고 `npm run test:db` 로 로컬에서도 돌릴 수 있습니다.
검사하는 것은 두 가지입니다.

- **RLS 격리** — 남의 비공개 기록이 보이지 않는지, 남의 농장에 작물을 넣을 수 없는지,
  남의 기록을 지울 수 없는지. 반대로 공개 기록과 그 작물명은 피드용으로 보이는지.
- **사진 또는 내용 중 하나** — 사진만 있는 기록, 내용만 있는 기록은 저장되고
  둘 다 없는 빈 기록은 막히는지.

두 번째 항목은 실제로 한 번 깨졌던 곳이라 회귀 검사로 남겨뒀습니다.
사진만 있는 기록 검사는 **일부러 트랜잭션으로 묶지 않고** 앱과 똑같이 돌립니다.
묶어서 돌리면 통과해버려서 버그를 놓칩니다.

CI 는 Supabase 에 접속하지 않습니다. 빌드에 쓰는 값은 형식만 맞춘 가짜이고,
DB 검사는 일회용 Postgres 컨테이너에 `supabase/tests/00_stub.sql` 로
`auth` / `storage` 스키마만 흉내내서 씁니다.

---

## 화면 (MVP 10개)

| # | 화면 | 경로 |
|---|---|---|
| 01 | Splash / Login | `/login` |
| 02 | Onboarding — 농장 만들기 | `/onboarding` |
| 03 | Onboarding — 첫 작물 등록 | `/onboarding/crop` |
| 04 | Home | `/home` |
| 05 | 내 농장 | `/farm` |
| 06 | **작물 상세** | `/crop/[cropId]` |
| 07 | 농사 기록 작성 | `/entry/new` |
| 08 | 사진 질문 작성 | `/question/new` |
| 09 | AI 답변 | `/question/new` (질문 후 같은 화면) |
| 10 | 농사 이야기 Feed | `/feed` |

서비스의 중심 화면은 홈이 아니라 **`/crop/[cropId]`** 입니다.
한 작물의 성장 기록, 사진, 질문, AI 답변, 수확 기록이 모두 여기에 쌓입니다.
사용 기간이 길어질수록 개인 농사 연대기가 만들어집니다.

---

## API

```
POST   /api/farms                        농장 만들기
GET    /api/farms                        내 농장 목록

POST   /api/crops                        작물 등록
GET    /api/crops                        작물 목록
GET    /api/crops/:id                    작물 하나
PATCH  /api/crops/:id                    작물 수정

POST   /api/entries                      농사 기록 만들기
GET    /api/crops/:id/entries            작물 타임라인
DELETE /api/entries/:id                  기록 삭제

GET    /api/feed                         공개 피드
POST   /api/entries/:id/reaction         잘 키우셨어요
DELETE /api/entries/:id/reaction         반응 취소

POST   /api/ai/crop-question             사진으로 물어보기

PATCH  /api/profile                      닉네임·지역 (가입 1걸음)
POST   /api/farmers/:id/follow           그 농장 팔로우
DELETE /api/farmers/:id/follow           팔로우 취소
```

---

## 설계 메모

### 기록과 자랑은 같은 데이터

별도의 SNS 게시물을 만들지 않습니다. 기록을 쓸 때
`다른 사람에게도 보여주기` 토글을 켜면 `entries.visibility` 가 `public` 이 되고
그대로 피드에 나옵니다. 덕분에 개발 복잡도가 크게 줄어듭니다.
MVP 에서 댓글은 없고 반응(`잘 키우셨어요`)만 있습니다.

### AI 답변은 자연어가 아니라 구조

백엔드는 긴 문단이 아니라 고정된 JSON 을 받습니다.
`summary` / `possible_causes` / `checks` / `actions` / `warning`.
화면은 항상 같은 순서로 이 다섯 칸을 보여줍니다.

지키는 원칙 (`src/lib/ai/answer.ts` 의 시스템 프롬프트):

- 병명을 확정하지 않습니다. `OO병입니다` 가 아니라 `OO일 가능성이 있습니다`.
- 농약·약품의 제품명과 사용량을 임의로 제안하지 않습니다.
  제품 라벨과 농촌진흥기관 기준을 확인하도록 안내합니다.
- 사진만으로 판단이 어려우면 어렵다고 적습니다.

안전 정책으로 답변이 거절되면 사용자에게는 사진을 다시 찍도록 안내하고,
질문과 사진은 기록에 그대로 남습니다.

### 기록은 사진 한 장만으로도 저장된다

명세상 농사 기록에 **반드시** 입력해야 하는 것은 없습니다.
사진 또는 내용 중 하나만 있으면 됩니다.

이 규칙은 DB 의 deferrable 제약으로 지켜집니다. 그런데 `supabase-js` 로
기록과 사진을 따로 insert 하면 각각 별도 트랜잭션이라, 사진만 있는 기록은
사진이 붙기도 전에 거절됩니다. 그래서 둘을 한 번에 넣는
`create_entry_with_images()` 함수를 두고 API 가 이 함수를 부릅니다
(`supabase/migrations/0004_create_entry_rpc.sql`).

### 사진

업로드 전에 브라우저에서 긴 변 1600px 으로 줄이고 JPEG 으로 다시 굽습니다.
원본을 그대로 저장하지 않습니다.
경로는 `users/{userId}/crops/{cropId}/` 이고, 쓰기는 본인 폴더로만 제한됩니다.

피드에서 `<img>` 로 바로 부르기 위해 버킷 읽기는 공개입니다.
URL 을 아는 사람은 볼 수 있으므로, 비공개 기록의 사진까지 숨겨야 한다면
버킷을 비공개로 바꾸고 signed URL 로 전환해야 합니다.

사진 질문 API 는 우리 스토리지의 **내 폴더** URL 만 받습니다.
임의의 외부 URL 을 모델에 그대로 넘기지 않습니다.

---

## 지표

가입 첫날 경험해야 하는 행동은 `농장 생성 → 작물 1개 등록 → 첫 사진 기록` 이고,
이 세 개가 온보딩 완료 조건입니다.

- **Activation** — 가입 후 24시간 내 `crop_created + entry_created` 완료 비율
- **Retention** — 가입 후 7일 안에 다시 기록을 작성한 비율
- **Core metric** — 주간 농사 기록 작성 사용자 수 (WAU 보다 중요)

이벤트는 `src/lib/analytics.ts` 에 정의되어 있고 지금은 서버 로그로만 남습니다.

---

## MVP 에서 하지 않는 것

댓글, 팔로우, DM, 농산물 판매, 쇼핑, 전문가 매칭, 농약 DB, 날씨 예측,
농업 뉴스, 작물 자동 스케줄, 커뮤니티 게시판, 긴 대화형 AI 챗봇, 지도 기반 농장 찾기.

사용자가 실제로 기록을 남기는 것이 확인된 뒤에 추가합니다.

## 기록을 이어가게 하는 것

소통보다 기록에 무게를 두었다. 반응이나 팔로워는 남이 주는 힘이라
끊기면 같이 끊긴다. 그래서 쌓인 기록 자체가 돌아오게 만들었다.

- **자란 모습** (`/crop/[id]/photos`) — 한 작물의 사진만 심은 순서대로.
  글은 읽어야 알지만 사진은 보면 바로 안다.
- **빠른 기록** — 홈의 작물을 길게 누르면 `물 줬어요` 한 번으로 끝난다.
  기록이 끊기는 건 쓸 말이 없어서가 아니라 화면을 몇 번 넘겨야 해서다.
- **지난 기록** — 홈 맨 위에 작년 오늘의 기록 한 쪽.
  작년이 없으면 반년 전, 석 달 전, 한 달 전으로 내려오며 찾는다.

연속 기록 일수는 두지 않았다. 하루 끊기면 포기하게 만드는 장치라
부담 없이 오래 가는 쪽과 맞지 않는다.

## 다음에 만들 것

농사 캘린더 · 한 해 돌아보기 ·
**농사 기억 검색** (`작년에 배추 언제 심었지?`)

농사 기억 검색이 장기적으로 가장 중요합니다.
MVP 가 쌓는 타임라인이 그대로 그 기능의 재료가 됩니다.
