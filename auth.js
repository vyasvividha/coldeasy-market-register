// Shared helper: the login cookie holds a hash of the password and a secret, never the password itself.
export const COOKIE = "ce_auth";
export async function token() {
  const pw = process.env.APP_PASSWORD || "";
  const secret = process.env.AUTH_SECRET || "coldeasy-market-register";
  const data = new TextEncoder().encode(pw + "|" + secret);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
export function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  const hit = raw.split(/;\s*/).find(c => c.startsWith(name + "="));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : "";
}
export async function signedIn(request) {
  if (!process.env.APP_PASSWORD) return false;
  return readCookie(request, COOKIE) === (await token());
}
