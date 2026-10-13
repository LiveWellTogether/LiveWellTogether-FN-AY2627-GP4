import { clearTokens, getDeviceId, loadTokens, saveTokens } from '@/lib/tokens';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type RequestOptions = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: unknown; auth?: boolean };

async function send(path: string, options: RequestOptions, accessToken?: string): Promise<Response> {
  return fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

/** Gets a new access token with the refresh token. Returns null when the user has to sign in again. */
async function refreshAccessToken(): Promise<string | null> {
  const stored = await loadTokens();
  if (!stored) return null;
  const response = await send('/auth/refresh', {
    method: 'POST',
    body: { refreshToken: stored.refreshToken, deviceId: await getDeviceId() },
  });
  if (!response.ok) {
    if (response.status === 401) await clearTokens();
    return null;
  }
  const next = (await response.json()) as { accessToken: string; refreshToken: string; expiresIn: number };
  // The web session keeps its original end date, so it stays at 30 days from the first sign-in.
  await saveTokens(next, stored.sessionEndsAt);
  return next.accessToken;
}

/** Calls the API. With auth, adds the access token and retries once after a refresh. */
export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  let token: string | undefined;
  if (options.auth) {
    const stored = await loadTokens();
    if (!stored) throw new ApiError(401, 'Not signed in');
    token = stored.accessExpiresAt > Date.now() ? stored.accessToken : ((await refreshAccessToken()) ?? undefined);
    if (!token) throw new ApiError(401, 'Please sign in again');
  }
  let response = await send(path, options, token);
  if (response.status === 401 && options.auth) {
    const fresh = await refreshAccessToken();
    if (!fresh) throw new ApiError(401, 'Please sign in again');
    response = await send(path, options, fresh);
  }
  if (!response.ok) {
    let message = response.statusText;
    try {
      const data = (await response.json()) as { message?: string | string[] };
      message = Array.isArray(data.message) ? data.message.join(', ') : (data.message ?? message);
    } catch {
      // no JSON body
    }
    throw new ApiError(response.status, message);
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}
