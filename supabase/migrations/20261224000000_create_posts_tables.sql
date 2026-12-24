-- 일취월장 글 저장 표 (Supabase SQL Editor에서 한 번만 실행하면 됩니다)
--   * public.posts        : 일자리 공고·공지 (기존 data/posts.json 567건)
--   * public.blog_posts   : 블로그 자료 (기존 data/blog-posts.json 28편)
--
-- 읽기: 누구나(anon/authenticated) SELECT만 가능 — 사이트의 공개 읽기용
-- 쓰기: service_role만 가능 — 사이트의 서버(관리자 로그인 확인 뒤)에서만 사용
--   anon/authenticated에는 INSERT/UPDATE/DELETE 권한을 주지 않고, RLS에도 쓰기 정책이 없습니다.
-- 기존 public.jobs 표(원래 봄 사이트 자료)는 건드리지 않습니다.

create table if not exists public.posts (
  id text primary key,
  category text not null,
  title text not null,
  company text not null default '',
  location text not null default '',
  regions text[] not null default '{}',
  disabilities text[] not null default '{}',
  role text not null default 'general',
  salary text not null default '',
  deadline text not null default '',
  closed boolean not null default false,
  phone text not null default '',
  email text not null default '',
  url text not null default '',
  author text not null default '',
  posted_at text not null default '',
  imported boolean not null default false,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id text primary key,
  category text not null,
  title text not null,
  summary text not null default '',
  body text not null,
  author text not null default '',
  published_at text not null default '',
  source_url text not null default '',
  blog_category text not null default '봄과함께',
  imported boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_posted_at_idx on public.posts (posted_at desc);
create index if not exists blog_posts_published_at_idx on public.blog_posts (published_at desc);

comment on table public.posts is '일취월장 일자리 공고·공지 (data/posts.json 567건 이전)';
comment on table public.blog_posts is '일취월장 블로그 자료 (data/blog-posts.json 28편 이전)';

-- updated_at을 고칠 때마다 자동으로 갱신합니다.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- Row Level Security: 읽기만 공개, 쓰기는 service_role 전용
alter table public.posts enable row level security;
alter table public.blog_posts enable row level security;

drop policy if exists "posts are readable by everyone" on public.posts;
create policy "posts are readable by everyone"
  on public.posts for select
  using (true);

drop policy if exists "blog posts are readable by everyone" on public.blog_posts;
create policy "blog posts are readable by everyone"
  on public.blog_posts for select
  using (true);

-- 새 표에 Supabase 기본값으로 붙는 anon/authenticated 전체 권한을 먼저 회수하고 SELECT만 남깁니다.
revoke all on table public.posts from public, anon, authenticated;
revoke all on table public.blog_posts from public, anon, authenticated;
grant select on table public.posts to anon, authenticated;
grant select on table public.blog_posts to anon, authenticated;
grant all on table public.posts to service_role;
grant all on table public.blog_posts to service_role;

-- 확인용: 표가 만들어졌는지, 정책이 붙었는지 봅니다.
select table_name
from information_schema.tables
where table_schema = 'public' and table_name in ('posts', 'blog_posts')
order by table_name;
