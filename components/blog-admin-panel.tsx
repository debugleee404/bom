"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  deleteBlogPostAction,
  importBlogPreviewAction,
  saveBlogPostAction,
} from "@/app/actions";
import { BLOG_CATEGORIES, blogCategoryLabel } from "@/lib/blog-taxonomy";
import { emptyFormState, type BlogPost } from "@/lib/types";

type Draft = {
  id: string;
  title: string;
  category: BlogPost["category"];
  summary: string;
  body: string;
  author: string;
  publishedAt: string;
  sourceUrl: string;
  blogCategory: string;
};

const emptyDraft: Draft = {
  id: "",
  title: "",
  category: "jobs",
  summary: "",
  body: "",
  author: "일취월장",
  publishedAt: "",
  sourceUrl: "",
  blogCategory: "봄과함께",
};

function draftFrom(post: BlogPost): Draft {
  return {
    id: post.id,
    title: post.title,
    category: post.category,
    summary: post.summary,
    body: post.body,
    author: post.author,
    publishedAt: post.publishedAt,
    sourceUrl: post.sourceUrl,
    blogCategory: post.blogCategory,
  };
}

export function BlogAdminPanel({ posts }: { posts: BlogPost[] }) {
  const [state, action, pending] = useActionState(saveBlogPostAction, emptyFormState);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [importUrl, setImportUrl] = useState("");
  const [importPending, setImportPending] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [importFailed, setImportFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(10);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [downloadMessage, setDownloadMessage] = useState("");

  const editing = Boolean(draft.id);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return posts;
    return posts.filter((post) =>
      `${post.title}\n${post.summary}\n${post.body}`.toLowerCase().includes(needle),
    );
  }, [posts, query]);

  const visible = filtered.slice(0, limit);

  function field<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  /** 호스팅에서 저장이 안 될 때, 지금 쓴 글 하나를 JSON 파일로 내려받습니다. */
  function downloadDraft() {
    if (!draft.title.trim() || !draft.body.trim()) {
      setDownloadMessage("제목과 본문을 먼저 적어 주세요.");
      return;
    }
    const today = new Date();
    const fallbackDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const payload = {
      id: draft.id || undefined,
      category: draft.category,
      title: draft.title.trim(),
      summary: draft.summary.trim(),
      body: draft.body.trim(),
      author: draft.author.trim() || "일취월장",
      publishedAt: draft.publishedAt || fallbackDate,
      sourceUrl: draft.sourceUrl.trim(),
      blogCategory: draft.blogCategory || "봄과함께",
      imported: false,
    };
    const name = `blog-post-${(draft.id || draft.publishedAt || fallbackDate).replace(/[^0-9a-zA-Z-]/g, "")}.json`;
    const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadMessage(
      `이 글을 ${name} 파일로 내려받았습니다. data/blog-posts.json에 넣어 배포하면 자료실에 나옵니다.`,
    );
  }

  async function loadPreview() {
    if (!importUrl.trim()) {
      setImportFailed(true);
      setImportMessage("블로그 글 주소를 먼저 적어 주세요.");
      return;
    }
    setImportPending(true);
    setImportFailed(false);
    setImportMessage("블로그 글을 불러오는 중입니다. 잠시만 기다려 주세요.");
    try {
      const result = await importBlogPreviewAction(importUrl);
      if (!result.ok) {
        setImportFailed(true);
        setImportMessage(`${result.message} 아래에 직접 적어 올릴 수 있습니다.`);
        return;
      }
      setDraft((current) => ({
        ...current,
        title: result.title,
        category: result.category,
        summary: result.summary,
        body: result.body,
        publishedAt: result.publishedAt || current.publishedAt,
        sourceUrl: result.sourceUrl,
      }));
      setImportFailed(false);
      setImportMessage(
        `제목과 본문을 불러왔습니다. 분류는 ‘${blogCategoryLabel(result.category)}’로 골라 두었으니 확인하고 저장해 주세요.`,
      );
    } catch {
      setImportFailed(true);
      setImportMessage("블로그 글을 불러오지 못했습니다. 직접 적어 올려 주세요.");
    } finally {
      setImportPending(false);
    }
  }

  return (
    <div>
      <p>
        네이버 블로그 「세상을 봄」에 올린 글을 일취월장의 블로그 자료실에 올립니다. 글 주소를 넣으면
        제목과 본문을 불러오고, 잘 안 되면 직접 적어 올릴 수 있습니다. 저장하면 이 서버의 목록에
        바로 반영됩니다. 호스팅 환경에서 저장이 안 되면 JSON을 내려받아{" "}
        <strong>data/blog-posts.json</strong>을 바꾼 뒤 다시 배포하세요.
      </p>
      <div className="admin-tools">
        <a className="btn" href="/admin/export-blog">
          블로그 JSON 내려받기
        </a>
        <Link className="btn" href="/blog/all">
          블로그 자료실 보기
        </Link>
      </div>

      <section className="import-box" aria-labelledby="blog-import-heading">
        <h2 id="blog-import-heading">네이버 블로그 글 주소로 불러오기</h2>
        <p className="help">
          글 주소를 넣고 불러오기를 누르면 제목, 본문, 분류를 미리 채웁니다. 예:
          https://m.blog.naver.com/kookjjaing/224496209983
        </p>
        <div className="field">
          <label htmlFor="blog-import-url">블로그 글 주소</label>
          <input
            id="blog-import-url"
            type="url"
            inputMode="url"
            value={importUrl}
            onChange={(event) => setImportUrl(event.target.value)}
            placeholder="https://m.blog.naver.com/kookjjaing/000000000000"
          />
        </div>
        <div className="actions">
          <button className="btn btn-primary" type="button" onClick={loadPreview} disabled={importPending}>
            {importPending ? "불러오는 중" : "제목·본문 불러오기"}
          </button>
        </div>
        <p
          role="status"
          aria-live="polite"
          className={importFailed ? "field-error" : "help"}
          id="blog-import-status"
        >
          {importMessage}
        </p>
      </section>

      <form className="filter-panel" action={action} aria-labelledby="blog-form-heading">
        <h2 id="blog-form-heading">{editing ? "블로그 자료 수정" : "블로그 자료 직접 쓰기"}</h2>
        {state.message ? (
          <p id="blog-form-error" tabIndex={-1} role="alert" className="field-error">
            {state.message}
          </p>
        ) : null}
        {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
        <input type="hidden" name="blogCategory" value={draft.blogCategory} />

        <div className="form-grid">
          <div className="field span-2">
            <label htmlFor="blog-title">제목 (필수)</label>
            <input
              id="blog-title"
              name="title"
              required
              minLength={2}
              maxLength={200}
              value={draft.title}
              onChange={(event) => field("title", event.target.value)}
              aria-invalid={state.fieldErrors?.title ? true : undefined}
              aria-describedby={state.fieldErrors?.title ? "err-blog-title" : undefined}
            />
            {state.fieldErrors?.title ? (
              <p id="err-blog-title" className="field-error">
                {state.fieldErrors.title}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="blog-category">블로그 분류 (필수)</label>
            <select
              id="blog-category"
              name="category"
              value={draft.category}
              onChange={(event) => field("category", event.target.value as Draft["category"])}
              required
            >
              {BLOG_CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            {state.fieldErrors?.category ? (
              <p className="field-error">{state.fieldErrors.category}</p>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="blog-published">올린 날</label>
            <input
              id="blog-published"
              name="publishedAt"
              type="date"
              value={draft.publishedAt}
              onChange={(event) => field("publishedAt", event.target.value)}
              aria-invalid={state.fieldErrors?.publishedAt ? true : undefined}
              aria-describedby="blog-published-help"
            />
            <p id="blog-published-help" className="help">
              비워 두면 오늘 날짜로 저장합니다.
            </p>
            {state.fieldErrors?.publishedAt ? (
              <p className="field-error">{state.fieldErrors.publishedAt}</p>
            ) : null}
          </div>

          <div className="field span-2">
            <label htmlFor="blog-source">원문 주소</label>
            <input
              id="blog-source"
              name="sourceUrl"
              type="url"
              inputMode="url"
              maxLength={500}
              value={draft.sourceUrl}
              onChange={(event) => field("sourceUrl", event.target.value)}
              aria-invalid={state.fieldErrors?.sourceUrl ? true : undefined}
            />
            {state.fieldErrors?.sourceUrl ? (
              <p className="field-error">{state.fieldErrors.sourceUrl}</p>
            ) : null}
          </div>

          <div className="field span-2">
            <label htmlFor="blog-summary">한 줄 요약</label>
            <input
              id="blog-summary"
              name="summary"
              maxLength={400}
              value={draft.summary}
              onChange={(event) => field("summary", event.target.value)}
            />
            <p className="help">비워 두면 본문 첫 문단에서 줄여 넣습니다.</p>
          </div>

          <div className="field">
            <label htmlFor="blog-author">쓴 사람</label>
            <input
              id="blog-author"
              name="author"
              maxLength={80}
              value={draft.author}
              onChange={(event) => field("author", event.target.value)}
            />
          </div>

          <div className="field span-2">
            <label htmlFor="blog-body">본문 (필수)</label>
            <textarea
              id="blog-body"
              name="body"
              required
              maxLength={20000}
              rows={16}
              value={draft.body}
              onChange={(event) => field("body", event.target.value)}
              aria-invalid={state.fieldErrors?.body ? true : undefined}
            />
            <p className="help">줄을 바꾸면 글에서도 문단이 나뉩니다.</p>
            {state.fieldErrors?.body ? <p className="field-error">{state.fieldErrors.body}</p> : null}
          </div>
        </div>

        <div className="actions">
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? "저장하는 중" : editing ? "수정 내용 저장" : "블로그 자료 저장"}
          </button>
          <button className="btn" type="button" onClick={downloadDraft}>
            이 글 JSON 내려받기
          </button>
          {editing ? (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setDraft(emptyDraft);
                setDownloadMessage("");
                document.getElementById("blog-title")?.focus();
              }}
            >
              새 글로 바꾸기
            </button>
          ) : null}
        </div>
        <p role="status" aria-live="polite" className="help">
          {downloadMessage}
        </p>
      </form>

      <h2>올린 블로그 자료</h2>
      <div className="field">
        <label htmlFor="blog-q">올린 자료 검색</label>
        <input
          id="blog-q"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setLimit(10);
          }}
        />
      </div>
      <p aria-live="polite">
        검색된 자료 {filtered.length}건, 전체 {posts.length}건.
      </p>
      <div className="post-list">
        {visible.map((post) => (
          <article key={post.id} className="admin-item">
            <h3>{post.title}</h3>
            <p className="quiet">
              {blogCategoryLabel(post.category)} · {post.publishedAt}
            </p>
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setDraft(draftFrom(post));
                  setConfirmId(null);
                  document.getElementById("blog-form-heading")?.scrollIntoView();
                  document.getElementById("blog-title")?.focus();
                }}
              >
                수정: {post.title}
              </button>
              {confirmId === post.id ? (
                <form action={deleteBlogPostAction}>
                  <p>‘{post.title}’ 자료를 삭제할까요? 삭제한 자료는 되돌릴 수 없습니다.</p>
                  <input type="hidden" name="id" value={post.id} />
                  <div className="actions">
                    <button className="btn btn-danger" type="submit">
                      삭제 확인
                    </button>
                    <button className="btn" type="button" onClick={() => setConfirmId(null)}>
                      취소
                    </button>
                  </div>
                </form>
              ) : (
                <button className="btn" type="button" onClick={() => setConfirmId(post.id)}>
                  삭제: {post.title}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      {visible.length === 0 ? <p>검색된 자료가 없습니다.</p> : null}
      {limit < filtered.length ? (
        <p>
          <button className="btn" type="button" onClick={() => setLimit((value) => value + 10)}>
            자료 10개 더 보기
          </button>
        </p>
      ) : null}
    </div>
  );
}
