// Shared pipeline data (stage, owner, notes...) for the whole team, kept in Upstash Redis.
import { signedIn } from "../auth.js";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = "coldeasy:deals";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function redis(cmd) {
  const r = await fetch(URL_, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}`, "content-type": "application/json" }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error("redis " + r.status);
  return (await r.json()).result;
}

export async function GET(request) {
  if (!(await signedIn(request))) return json({ error: "not signed in" }, 401);
  if (!URL_ || !TOKEN) return json({ error: "database not connected" }, 503);
  const flat = (await redis(["HGETALL", KEY])) || [];
  const deals = {};
  for (let i = 0; i < flat.length; i += 2) { try { deals[flat[i]] = JSON.parse(flat[i + 1]); } catch (e) {} }
  return json({ deals });
}

export async function POST(request) {
  if (!(await signedIn(request))) return json({ error: "not signed in" }, 401);
  if (!URL_ || !TOKEN) return json({ error: "database not connected" }, 503);
  let body = {};
  try { body = await request.json(); } catch (e) {}
  const id = String(body.id || "");
  if (!/^[a-z0-9-]{1,40}$/.test(id) || typeof body.deal !== "object") return json({ error: "bad request" }, 400);
  const s = JSON.stringify(body.deal);
  if (s.length > 20000) return json({ error: "too large" }, 413);
  await redis(["HSET", KEY, id, s]);
  return json({ ok: true });
}
