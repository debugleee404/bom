import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "bom_admin";

function mac(value: string) {
  return createHmac("sha256", "bom-admin-v1").update(value).digest();
}

function safeEqual(a: Buffer, b: Buffer) {
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function adminPassword() {
  return (process.env.ADMIN_PASSWORD ?? "").trim();
}

export function passwordMatches(input: string) {
  const expected = adminPassword();
  const candidate = input.trim();
  if (!expected || !candidate) return false;
  return safeEqual(mac(candidate), mac(expected));
}

export function adminToken() {
  const expected = adminPassword();
  if (!expected) return "";
  return mac(expected).toString("hex");
}

export async function isAdmin() {
  const token = adminToken();
  if (!token) return false;
  const jar = await cookies();
  const current = jar.get(ADMIN_COOKIE)?.value ?? "";
  return safeEqual(Buffer.from(current), Buffer.from(token));
}
