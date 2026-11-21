// Customer Account API — OAuth PKCE helpers.
// All env vars are server-only secrets (no PUBLIC_ prefix).
// Register in Shopify Admin → Headless/Hydrogen channel → Customer Account API.

import { createHash, randomBytes } from 'node:crypto';
import type { AstroCookies } from 'astro';

/** Read an env var: build-time inline (import.meta.env) or runtime (process.env).
 *  On Cloudflare, dashboard vars are exposed on process.env via `nodejs_compat`. */
function env(key: string): string | undefined {
  const meta = (import.meta.env as Record<string, string | undefined>)[key];
  if (meta) return meta;
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[key];
}

const SHOP_ID   = env('SHOPIFY_SHOP_ID') as string;
export const CLIENT_ID = env('CUSTOMER_ACCOUNT_API_CLIENT_ID') as string;
const API_VER   = env('CUSTOMER_ACCOUNT_API_VERSION') ?? '2025-01';

/** True when accounts are configured; hide the account link otherwise. */
export const isCustomerAccountConfigured = Boolean(SHOP_ID && CLIENT_ID);

const AUTH_BASE = `https://shopify.com/authentication/${SHOP_ID}`;

// IMPORTANT: GraphQL endpoint does NOT include `authentication/` in the path.
// OAuth routes (authorize/token/logout) use AUTH_BASE; GQL uses SHOP_ID directly.
const GQL_URL   = `https://shopify.com/${SHOP_ID}/account/customer/api/${API_VER}/graphql`;

export const LOGOUT_URL = `${AUTH_BASE}/logout`;

// ── OAuth ────────────────────────────────────────────────────────────────────

export function buildAuthUrl(
  redirectUri: string,
  codeChallenge: string,
  state: string,
  nonce: string,
): string {
  const p = new URLSearchParams({
    client_id: CLIENT_ID,
    scope: 'openid email customer-account-api:full',
    response_type: 'code',
    redirect_uri: redirectUri,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state,
    nonce,
  });
  return `${AUTH_BASE}/oauth/authorize?${p}`;
}

export interface TokenResponse {
  access_token: string;
  id_token?: string;
  refresh_token?: string;
  expires_in: number;
  token_type?: string;
  error?: string;
  error_description?: string;
}

// Shopify validates the Origin header against the registered JavaScript origin
// in the app's "Application setup" — required for token exchange to succeed.
async function postToken(origin: string, body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch(`${AUTH_BASE}/oauth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Origin': origin,
      'User-Agent': 'Astro Shopify Customer Account',
    },
    body: new URLSearchParams(body),
  });
  const json = await res.json() as TokenResponse;
  if (!res.ok || json.error) {
    throw new CustomerApiError(
      `Token request failed (${res.status}): ${json.error ?? ''} ${json.error_description ?? ''}`.trim(),
      res.status,
    );
  }
  return json;
}

export async function exchangeCode(
  code: string,
  redirectUri: string,
  codeVerifier: string,
  origin: string,
): Promise<TokenResponse> {
  return postToken(origin, {
    grant_type: 'authorization_code',
    client_id: CLIENT_ID,
    redirect_uri: redirectUri,
    code,
    code_verifier: codeVerifier,
  });
}

export async function refreshTokens(refreshToken: string, origin: string): Promise<TokenResponse> {
  return postToken(origin, {
    grant_type: 'refresh_token',
    client_id: CLIENT_ID,
    refresh_token: refreshToken,
  });
}

// ── GraphQL ──────────────────────────────────────────────────────────────────

export class CustomerApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'CustomerApiError';
  }
}

export async function gqlCustomer<T = unknown>(
  accessToken: string,
  origin: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const res = await fetch(GQL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Customer Account API uses raw token — NOT "Bearer <token>".
      'Authorization': accessToken,
      // The GraphQL endpoint validates Origin against the app's registered
      // JavaScript origin(s); a missing/mismatched Origin returns HTTP 403.
      'Origin': origin,
      'User-Agent': 'Astro Shopify Customer Account',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 401) throw new CustomerApiError('Unauthorized — token expired or invalid', 401);
  if (!res.ok) throw new CustomerApiError(`Customer API HTTP ${res.status}`, res.status);
  const json = await res.json() as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new CustomerApiError(json.errors.map(e => e.message).join('; '));
  if (!json.data) throw new CustomerApiError('Empty response from Customer Account API');
  return json.data as T;
}

// ── PKCE (Node crypto — RFC 7636) ────────────────────────────────────────────

export function generateCodeVerifier(): string {
  return randomBytes(32).toString('base64url');
}

export function generateCodeChallenge(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url');
}

export function generateRandom(bytes = 16): string {
  return randomBytes(bytes).toString('base64url');
}

// Keep old generatePkce/generateNonce for backward compat with login.astro
export async function generatePkce(): Promise<{ verifier: string; challenge: string }> {
  const verifier = generateCodeVerifier();
  return { verifier, challenge: generateCodeChallenge(verifier) };
}

export function generateNonce(): string {
  return generateRandom(16);
}

// ── Origin helper: X-Forwarded-Proto aware (ngrok / reverse proxies) ─────────
// Ngrok terminates TLS and forwards HTTP to the local server, so
// Astro.request.url gives http://. Reading the forwarded header ensures the
// OAuth redirect_uri and Origin are always the correct public https:// URL.

export function getRequestOrigin(request: Request): string {
  const url     = new URL(request.url);
  const fwdProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const fwdHost  = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host     = fwdHost || request.headers.get('host') || url.host;
  const isLocal  = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const proto    = fwdProto ?? (isLocal ? 'http' : 'https');
  return `${proto}://${host}`;
}

// ── Cookie names ─────────────────────────────────────────────────────────────

export const C_ACCESS   = 'ca_access';
export const C_REFRESH  = 'ca_refresh';
export const C_ID       = 'ca_id';
export const C_VERIFIER = 'ca_verifier';
export const C_STATE    = 'ca_state';
export const C_NONCE    = 'ca_nonce';

// ── Session helpers (shared by every /account page) ──────────────────────────

const MONTH = 60 * 60 * 24 * 30;

/** Store tokens in httpOnly cookies so client JS can never read them. */
export function setSessionCookies(cookies: AstroCookies, tokens: TokenResponse, origin: string): void {
  const base = { httpOnly: true, sameSite: 'lax' as const, secure: origin.startsWith('https://'), path: '/' };
  cookies.set(C_ACCESS, tokens.access_token, { ...base, maxAge: tokens.expires_in ?? 86400 });
  if (tokens.refresh_token) cookies.set(C_REFRESH, tokens.refresh_token, { ...base, maxAge: MONTH });
  if (tokens.id_token) cookies.set(C_ID, tokens.id_token, { ...base, maxAge: MONTH });
}

/**
 * Current access token, refreshing it when the access cookie has expired.
 * Returns null when the shopper must sign in again.
 */
export async function getAccessToken(cookies: AstroCookies, request: Request): Promise<string | null> {
  const access = cookies.get(C_ACCESS)?.value;
  if (access) return access;
  const refresh = cookies.get(C_REFRESH)?.value;
  if (!refresh) return null;
  try {
    const origin = getRequestOrigin(request);
    const tokens = await refreshTokens(refresh, origin);
    setSessionCookies(cookies, tokens, origin);
    return tokens.access_token;
  } catch {
    return null;
  }
}
