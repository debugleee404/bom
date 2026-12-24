"use client";

import { useActionState, useMemo, useState, type ChangeEvent } from "react";
import { deletePostAction, loginAction, logoutAction, savePostAction } from "@/app/actions";
import { CATEGORIES, DISABILITIES, REGIONS, ROLES, categoryLabel } from "@/lib/taxonomy";
import { emptyFormState, type Post } from "@/lib/types";

function toggleExclusive(event: ChangeEvent<HTMLInputElement>, exclusive: string) {
  const form = event.currentTarget.form;
  if (!form) return;
  const boxes = [...form.querySelectorAll<HTMLInputElement>(`input[name="${event.currentTarget.name}"]`)];
  if (event.currentTarget.value === exclusive && event.currentTarget.checked) {
    boxes.forEach((box) => {
      if (box.value !== exclusive) box.checked = false;
    });
  } else if (event.currentTarget.checked) {
    const all = boxes.find((box) => box.value === exclusive);
    if (all) all.checked = false;
  }
}

export function AdminPanel({ posts }: { posts: Post[] }) {
  const [state, action, pending] = useActionState(savePostAction, emptyFormState);
  const [editing, setEditing] = useState<Post | null>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(20);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return posts;
    return posts.filter((post) =>
      `${post.title}\n${post.company}\n${post.location}`.toLowerCase().includes(needle),
    );
  }, [posts, query]);

  const visible = filtered.slice(0, limit);
  const formKey = editing?.id ?? "new";

  return (
    <div>
      <p>
        글을 올리거나 고치거나 지웁니다. 저장하면 이 서버의 목록에 바로 반영됩니다. 호스팅
        환경에서 저장이 안 되면 JSON 파일을 내려받아 <strong>data/posts.json</strong>을 바꾼 뒤
        다시 배포하세요.
      </p>
      <div className="admin-tools">
        <a className="btn" href="/admin/export">
          JSON 내려받기
        </a>
        <form action={logoutAction}>
          <button className="btn" type="submit">
            로그아웃
          </button>
        </form>
      </div>

      <form id="post-form" key={formKey} className="filter-panel" action={action}>
        <h2>{editing ? "글 수정" : "새 글 쓰기"}</h2>
        {state.message ? (
          <p id="form-error" tabIndex={-1} role="alert" className="field-error">
            {state.message}
          </p>
        ) : null}
        {editing ? <input type="hidden" name="id" value={editing.id} /> : null}

        <div className="form-grid">
          <div className="field">
            <label htmlFor="post-title">제목 (필수)</label>
            <input
              id="post-title"
              name="title"
              required
              minLength={2}
              maxLength={200}
              defaultValue={editing?.title ?? ""}
              aria-invalid={state.fieldErrors?.title ? true : undefined}
              aria-describedby={state.fieldErrors?.title ? "err-title" : undefined}
            />
            {state.fieldErrors?.title ? (
              <p id="err-title" className="field-error">
                {state.fieldErrors.title}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="post-category">공고 종류 (필수)</label>
            <select id="post-category" name="category" defaultValue={editing?.category ?? "jobs"} required>
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend>모집 상태 (필수)</legend>
            <label className="check-line">
              <input type="radio" name="closed" value="0" defaultChecked={!editing?.closed} />
              모집 중
            </label>
            <label className="check-line">
              <input type="radio" name="closed" value="1" defaultChecked={Boolean(editing?.closed)} />
              마감
            </label>
          </fieldset>

          <fieldset>
            <legend>장애 유형 (필수)</legend>
            <div className="check-grid">
              <label>
                <input
                  type="checkbox"
                  name="disabilities"
                  value="all"
                  defaultChecked={!editing || editing.disabilities.includes("all")}
                  onChange={(event) => toggleExclusive(event, "all")}
                />
                제한 없음
              </label>
              {DISABILITIES.map((item) => (
                <label key={item.id}>
                  <input
                    type="checkbox"
                    name="disabilities"
                    value={item.id}
                    defaultChecked={editing?.disabilities.includes(item.id) ?? false}
                    onChange={(event) => toggleExclusive(event, "all")}
                  />
                  {item.label}
                </label>
              ))}
            </div>
            {state.fieldErrors?.disabilities ? (
              <p className="field-error">{state.fieldErrors.disabilities}</p>
            ) : (
              <p className="help">특정 유형만 해당하면 그 유형만 고르세요. 안마·헬스키퍼는 시각을 고릅니다.</p>
            )}
          </fieldset>

          <fieldset>
            <legend>지역 (필수)</legend>
            <div className="check-grid">
              {REGIONS.map((item) => (
                <label key={item.id}>
                  <input
                    type="checkbox"
                    name="regions"
                    value={item.id}
                    defaultChecked={
                      editing ? editing.regions.includes(item.id) : item.id === "nationwide"
                    }
                    onChange={(event) => toggleExclusive(event, "nationwide")}
                  />
                  {item.label}
                </label>
              ))}
            </div>
            {state.fieldErrors?.regions ? <p className="field-error">{state.fieldErrors.regions}</p> : null}
          </fieldset>

          <div className="field">
            <label htmlFor="post-role">직무</label>
            <select id="post-role" name="role" defaultValue={editing?.role ?? "general"}>
              {ROLES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="post-company">기관명</label>
            <input id="post-company" name="company" maxLength={200} defaultValue={editing?.company ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="post-location">근무지</label>
            <input id="post-location" name="location" maxLength={300} defaultValue={editing?.location ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="post-salary">급여</label>
            <input id="post-salary" name="salary" maxLength={200} defaultValue={editing?.salary ?? ""} />
          </div>
          <div className="field">
            <label htmlFor="post-deadline">마감</label>
            <input
              id="post-deadline"
              name="deadline"
              maxLength={80}
              defaultValue={editing?.deadline ?? ""}
              placeholder="예: 2026-12-11 또는 채용 시 마감"
            />
          </div>
          <div className="field">
            <label htmlFor="post-phone">전화</label>
            <input id="post-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} defaultValue={editing?.phone ?? ""} />
            {state.fieldErrors?.phone ? <p className="field-error">{state.fieldErrors.phone}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="post-email">이메일</label>
            <input
              id="post-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={120}
              defaultValue={editing?.email ?? ""}
            />
            {state.fieldErrors?.email ? <p className="field-error">{state.fieldErrors.email}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="post-url">원문 주소</label>
            <input id="post-url" name="url" type="url" inputMode="url" maxLength={500} defaultValue={editing?.url ?? ""} />
            {state.fieldErrors?.url ? <p className="field-error">{state.fieldErrors.url}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="post-author">작성자</label>
            <input id="post-author" name="author" maxLength={80} defaultValue={editing?.author ?? "일취월장"} />
          </div>
          <div className="field">
            <label htmlFor="post-body">본문 (필수)</label>
            <textarea id="post-body" name="body" required maxLength={20000} defaultValue={editing?.body ?? ""} />
            {state.fieldErrors?.body ? <p className="field-error">{state.fieldErrors.body}</p> : null}
          </div>
        </div>
        <div className="actions">
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending ? "저장하는 중" : editing ? "수정 내용 저장" : "글 저장"}
          </button>
          {editing ? (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setEditing(null);
                document.getElementById("post-title")?.focus();
              }}
            >
              새 글로 바꾸기
            </button>
          ) : null}
        </div>
      </form>

      <h2>올린 글</h2>
      <div className="field">
        <label htmlFor="admin-q">올린 글 검색</label>
        <input
          id="admin-q"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setLimit(20);
          }}
        />
      </div>
      <p aria-live="polite">검색된 글 {filtered.length}건, 전체 {posts.length}건.</p>
      <div className="post-list">
        {visible.map((post) => (
          <article key={post.id} className="admin-item">
            <h3>{post.title}</h3>
            <p className="quiet">
              {categoryLabel(post.category)} · {post.closed ? "마감" : "모집 중"} · {post.postedAt}
            </p>
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEditing(post);
                  setConfirmId(null);
                  document.getElementById("post-form")?.scrollIntoView();
                  document.getElementById("post-title")?.focus();
                }}
              >
                수정: {post.title}
              </button>
              {confirmId === post.id ? (
                <form action={deletePostAction}>
                  <p>‘{post.title}’ 글을 삭제할까요? 삭제한 글은 되돌릴 수 없습니다.</p>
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
      {visible.length === 0 ? <p>검색된 글이 없습니다.</p> : null}
      {limit < filtered.length ? (
        <p>
          <button className="btn" type="button" onClick={() => setLimit((value) => value + 20)}>
            글 20개 더 보기
          </button>
        </p>
      ) : null}
    </div>
  );
}

export function LoginPanel() {
  const [state, action, pending] = useActionState(loginAction, emptyFormState);

  return (
    <form className="login-card" action={action}>
      <h2>로그인</h2>
      <p>글을 올리려면 관리자 비밀번호가 필요합니다. 가입 계정이 아니라 서버에 저장한 비밀번호입니다.</p>
      {state.message ? (
        <p role="alert" className="field-error">
          {state.message}
        </p>
      ) : null}
      <div className="field">
        <label htmlFor="admin-password">비밀번호</label>
        <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <div className="actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "확인하는 중" : "로그인"}
        </button>
      </div>
    </form>
  );
}
