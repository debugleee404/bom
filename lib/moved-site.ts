// 예전 일취월장(Netlify)에서 새 일취월장(Vercel)으로 이전한 주소
export const NEW_SITE_URL = "https://bom-new-site.vercel.app";

// 새 사이트에도 같은 주소가 있는 공개 경로만 경로를 그대로 붙여 안내합니다.
const KNOWN_PATH = /^\/(?:board|blog|posts|legal)(?:\/|$)|^\/(?:about|contact)(?:\/|$)/;

export function newSitePathUrl(pathname: string): string {
  if (!pathname || pathname === "/") return NEW_SITE_URL;
  return KNOWN_PATH.test(pathname) ? `${NEW_SITE_URL}${pathname}` : NEW_SITE_URL;
}
