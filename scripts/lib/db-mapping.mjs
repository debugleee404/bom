// data/*.json의 글을 Supabase 표에 넣을 줄(snake_case)로 바꿉니다.
// lib/db-mapping.ts와 같은 규칙입니다(시험 tests/db-mapping.test.ts가 같은지 확인합니다).

export function postToRow(post) {
  return {
    id: post.id,
    category: post.category,
    title: post.title,
    company: post.company ?? "",
    location: post.location ?? "",
    regions: Array.isArray(post.regions) ? [...post.regions] : [],
    disabilities: Array.isArray(post.disabilities) ? [...post.disabilities] : [],
    role: post.role,
    salary: post.salary ?? "",
    deadline: post.deadline ?? "",
    closed: Boolean(post.closed),
    phone: post.phone ?? "",
    email: post.email ?? "",
    url: post.url ?? "",
    author: post.author ?? "",
    posted_at: post.postedAt ?? "",
    imported: Boolean(post.imported),
    body: post.body ?? "",
  };
}

export function blogPostToRow(post) {
  return {
    id: post.id,
    category: post.category,
    title: post.title,
    summary: post.summary ?? "",
    body: post.body ?? "",
    author: post.author ?? "",
    published_at: post.publishedAt ?? "",
    source_url: post.sourceUrl ?? "",
    blog_category: post.blogCategory ?? "",
    imported: Boolean(post.imported),
  };
}
