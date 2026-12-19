import { COOKIE, token } from "../auth.js";

export async function POST(request) {
  if (!process.env.APP_PASSWORD) return new Response("APP_PASSWORD not set", { status: 500 });
  let body = {};
  try { body = await request.json(); } catch (e) {}
  if ((body.password || "") !== process.env.APP_PASSWORD) {
    await new Promise(r => setTimeout(r, 800)); // slow down guessing
    return new Response("wrong password", { status: 401 });
  }
  const t = await token();
  return new Response("ok", {
    status: 200,
    headers: { "set-cookie": `${COOKIE}=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}` },
  });
}
