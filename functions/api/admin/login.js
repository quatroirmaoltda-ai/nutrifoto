import { createSession, sameOrigin, sessionCookie, verifySecret } from "../../_lib/admin-auth.js";

function reply(data, status = 200, cookie = "") {
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Pragma": "no-cache" };
  if (cookie) headers["Set-Cookie"] = cookie;
  return new Response(JSON.stringify(data), { status, headers });
}
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return reply({ error: "Origem não autorizada." }, 403);
  if (!env.ADMIN_ACCESS_CODE || !env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET) {
    return reply({ error: "O administrador ainda não foi configurado no servidor." }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return reply({ error: "Solicitação inválida." }, 400); }
  const codeOk = await verifySecret(body?.accessCode, env.ADMIN_ACCESS_CODE);
  const passwordOk = await verifySecret(body?.password, env.ADMIN_PASSWORD);
  if (!codeOk || !passwordOk) {
    // Do not reveal which credential was incorrect.
    return reply({ error: "Código ou senha incorretos." }, 401);
  }
  const token = await createSession(env.ADMIN_SESSION_SECRET);
  return reply({ ok: true, expiresIn: 28800 }, 200, sessionCookie(token));
}
