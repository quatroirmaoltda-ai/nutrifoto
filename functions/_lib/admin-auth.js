const COOKIE_NAME = "nutrifoto_admin";
const SESSION_SECONDS = 8 * 60 * 60;

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function base64UrlToBytes(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function hmac(secret, value) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
export function getCookie(request) {
  const header = request.headers.get("Cookie") || "";
  const match = header.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE_NAME + "="));
  return match ? match.slice(COOKIE_NAME.length + 1) : "";
}
export async function createSession(secret) {
  const now = Math.floor(Date.now() / 1000);
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ iat: now, exp: now + SESSION_SECONDS })));
  const signature = bytesToBase64Url(await hmac(secret, payload));
  return payload + "." + signature;
}
export async function isValidSession(request, secret) {
  if (!secret) return false;
  try {
    const token = getCookie(request);
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra) return false;
    const expected = await hmac(secret, payload);
    const supplied = base64UrlToBytes(signature);
    if (expected.length !== supplied.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ supplied[i];
    if (diff !== 0) return false;
    const data = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload)));
    const now = Math.floor(Date.now() / 1000);
    return Number.isInteger(data.iat) && Number.isInteger(data.exp) && data.iat <= now + 60 && data.exp > now && data.exp - data.iat <= SESSION_SECONDS;
  } catch {
    return false;
  }
}
export function sessionCookie(token) {
  return `${COOKIE_NAME}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`;
}
export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;
}
export async function verifySecret(input, expected) {
  if (typeof input !== "string" || typeof expected !== "string" || !expected) return false;
  const a = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input)));
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(expected)));
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
