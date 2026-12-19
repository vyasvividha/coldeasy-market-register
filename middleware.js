// Runs before every page: anyone without the login cookie is sent to /login.
import { signedIn } from "./auth.js";

export const config = {
  matcher: ["/((?!login|api/login|favicon.ico).*)"],
};

export default async function middleware(request) {
  if (await signedIn(request)) return; // let the request through
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
    return new Response(JSON.stringify({ error: "not signed in" }), { status: 401, headers: { "content-type": "application/json" } });
  }
  return Response.redirect(new URL("/login?next=" + encodeURIComponent(url.pathname + url.hash), url), 302);
}
