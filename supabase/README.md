# 일취월장 Supabase 글 저장 설정 안내 (광야 님용)

관리자 페이지(`/admin`)에서 글을 쓰고 저장할 때 생기던

> "이 서버에는 파일을 저장할 수 없습니다…"

오류를 고치기 위해, 글을 `data/posts.json` / `data/blog-posts.json` 파일 대신
이미 방문자 수(`site_visitors`)로 쓰고 있는 **Supabase 프로젝트**(`hufwjjgxkjlosvfhbqiw`)의
표(`public.posts`, `public.blog_posts`)에 저장하도록 바꾼 코드입니다.

설정은 아래 **세 단계**만 하면 됩니다. (5분 정도 걸립니다.)

---

## 1단계. 표 만들기 — SQL 한 번 실행

Supabase 대시보드 → 왼쪽 **SQL Editor** → 새 쿼리에 아래 파일 내용을 복사해 붙여넣고 **Run**.

- `supabase/migrations/20261224000000_create_posts_tables.sql`

이 SQL이 하는 일:

- `public.posts`(일자리 공고·공지), `public.blog_posts`(블로그 자료) 표와 순서용 인덱스 생성
- 읽기: 누구나 SELECT 가능(공개 글)
- 쓰기: `service_role`만 가능 (`anon`/`authenticated`에는 INSERT/UPDATE/DELETE 권한 없음, RLS에도 쓰기 정책 없음)
- 기존 `public.jobs` 표(원래 봄 사이트 자료)는 건드리지 않습니다.

## 2단계. 기존 글 옮기기 — 둘 중 하나만

### 방법 A. SQL Editor에 붙여넣기 (Node 없이 가능)

1. `supabase/seed/posts-01.sql` → 붙여넣고 Run
2. `supabase/seed/posts-02.sql` → 붙여넣고 Run
3. `supabase/seed/posts-03.sql` → 붙여넣고 Run
4. `supabase/seed/posts-04.sql` → 붙여넣고 Run
5. `supabase/seed/blog-posts.sql` → 붙여넣고 Run

합계: 공고 **567건**, 블로그 **28편**. 각 파일은 여러 번 실행해도 같은 id의 글이 중복되지 않습니다
(`on conflict (id) do update`). 파일이 바뀌면 `npm run db:seed:sql`로 다시 만들 수 있습니다.

### 방법 B. 시드 스크립트 (권장, 한 번에 끝)

Node 22가 있는 곳에서 저장소 폴더를 열고:

```bash
SUPABASE_SERVICE_ROLE_KEY='<Supabase secret(service_role) 키>' npm run db:seed
```

- 넣기 전 점검(키·네트워크 불필요): `npm run db:seed:dry`
- 넣은 뒤 건수 비교(읽기만): `npm run db:seed:check`
- 여러 번 실행해도 안전합니다(멱등 upsert).

> service_role 키는 비밀입니다. 채팅·문서·저장소에 남기지 말고, 이 명령을 실행하는 환경 변수에만 넣어 주세요.

## 3단계. Netlify 환경 변수에 비밀 키 넣기

Netlify → 해당 사이트 → **Site configuration → Environment variables**에서 추가:

| 이름 | 값 | 비고 |
| --- | --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 대시보드 → Project Settings → API Keys의 **secret(service_role)** 키 | 서버 전용. `NEXT_PUBLIC_`을 붙이지 마세요. |
| `SUPABASE_URL` | `https://hufwjjgxkjlosvfhbqiw.supabase.co` | 없어도 같은 주소를 기본값으로 씁니다. |

- `ADMIN_PASSWORD`는 지금 쓰는 값을 그대로 두면 됩니다(바꾸지 않았습니다).
- 환경 변수를 바꾼 뒤에는 **Deploy → Trigger deploy → Deploy site**로 한 번 다시 배포해야 새 값이 서버에 적용됩니다.
- **비밀 키를 넣기 전에 배포해도 사이트는 그대로 동작합니다.** 표가 없거나 키가 없으면 읽기는 예전처럼
  `data/posts.json` / `data/blog-posts.json` 파일로 자동 폴백하고, 관리자 저장 때만
  "설정이 아직 끝나지 않았다"는 한국어 안내가 나옵니다.

## 4단계. 배포 뒤 확인 순서 (관리자 페이지에서)

1. `https://benevolent-dango-95a17f.netlify.app/admin` 로그인
2. 시험 글 하나를 등록 → 목록(`/board/all`), 게시판, 검색, 상세(`/posts/새id`)에 **재배포 없이** 바로 보이는지
3. 새로고침해도 그대로 남아 있는지
4. 시험 글을 수정 → 상세에 바로 반영되는지
5. 시험 글을 삭제 → 목록·상세에서 사라지는지
6. 블로그 자료 탭(`/admin?tab=blog`)에서도 등록·수정·삭제가 같은 방식으로 되는지

## 참고: 코드가 하는 안전장치

- **비밀 키는 서버에만**: `SUPABASE_SERVICE_ROLE_KEY`는 `lib/supabase.ts`(서버 전용 모듈)에서만 읽고,
  `NEXT_PUBLIC_`이 아니므로 브라우저(클라이언트 코드)로 내려가지 않습니다. 공개 코드에는 이미 있던
  publishable(anon) 키만 씁니다.
- **관리자 확인**: 등록·수정·삭제 서버 액션은 맨 앞에서 `isAdmin()`(서명된 `bom_admin` 쿠키 검증)을
  확인한 뒤에만 DB에 씁니다. DB의 RLS도 쓰기는 `service_role`만 허용합니다.
- **바로 반영**: 목록·게시판·검색·상세·블로그·사이트맵은 요청마다 DB를 새로 읽고(`cache: "no-store"`),
  저장·삭제 뒤 `revalidatePath("/", "layout")`로 캐시를 비웁니다.
- **DB가 비어 있을 때의 자동 이전**: 표와 키를 준비했는데 시드를 아직 안 돌린 상태에서 관리자가 처음
  글을 저장하면, 서버가 `data/posts.json`(567건)·`data/blog-posts.json`(28편)을 한 번에 옮겨 담은 뒤
  저장합니다(표가 비어 있을 때만). 그래도 `npm run db:seed`를 먼저 돌려 두는 것이 가장 깔끔합니다.
- **글 주소 유지**: `id`를 그대로 옮기므로 `/posts/763` 같은 기존 주소가 그대로 열립니다.
