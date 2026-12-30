import { isValidSession } from "../../_lib/admin-auth.js";
export async function onRequestGet({ request, env }) {
  const ok = !!env.ADMIN_SESSION_SECRET && await isValidSession(request, env.ADMIN_SESSION_SECRET);
  return new Response(JSON.stringify({ authenticated: ok }), {
    status: ok ? 200 : 401,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
