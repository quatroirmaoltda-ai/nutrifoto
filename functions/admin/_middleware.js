import { isValidSession } from "../_lib/admin-auth.js";

export async function onRequest({ request, env, next }) {
  // Fail closed: the panel is unavailable until both secrets are configured.
  if (!env.ADMIN_ACCESS_CODE || !env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) {
    return new Response("Painel administrativo indisponível: configuração de segurança pendente.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
  if (!(await isValidSession(request, env.ADMIN_SESSION_SECRET))) {
    return new Response(null, {
      status: 302,
      headers: { Location: "/admin-login.html", "Cache-Control": "no-store" }
    });
  }
  const response = await next();
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store, private");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
