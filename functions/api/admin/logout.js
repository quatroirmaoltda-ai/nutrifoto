import { clearSessionCookie, isValidSession, sameOrigin } from "../../_lib/admin-auth.js";
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return new Response("Origem não autorizada.", { status: 403 });
  if (!env.ADMIN_SESSION_SECRET || !(await isValidSession(request, env.ADMIN_SESSION_SECRET))) {
    return new Response(null, { status: 204, headers: { "Set-Cookie": clearSessionCookie(), "Cache-Control": "no-store" } });
  }
  return new Response(null, { status: 204, headers: { "Set-Cookie": clearSessionCookie(), "Cache-Control": "no-store" } });
}
