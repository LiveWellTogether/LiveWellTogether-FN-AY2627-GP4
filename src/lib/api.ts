import {
  clearTokens,
  getDeviceId,
  loadTokens,
  saveTokens,
  tokenAccountId,
} from "@/lib/tokens";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Parsed JSON error body, when the API sent one (for example `{ code }`). */
    public body?: unknown,
  ) {
    super(message);
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  accountId?: string;
  timeoutMs?: number;
  /** Extra request headers, for example an Idempotency-Key. */
  headers?: Record<string, string>;

};

async function send(
  path: string,
  options: RequestOptions,
  accessToken?: string,
): Promise<Response> {
  const controller = options.timeoutMs ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), options.timeoutMs)
    : null;
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? "GET",
      signal: controller?.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body:
        options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    // Buffer the body inside the deadline too, including a stalled response stream.
    if (controller) {
      const body = await response.arrayBuffer();
      return new Response(
        response.status === 204 || response.status === 205 ? null : body,
        {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        },
      );
    }
    return response;
  } finally {
    if (timer !== null) clearTimeout(timer);
  }

}

/** Gets a new access token with the refresh token. Returns null when the user has to sign in again. */
let pendingRefresh: Promise<string | null> | null = null;
function refreshAccessToken(): Promise<string | null> {
  // Concurrent authenticated requests must share one rotation, not reuse the old refresh token.
  if (!pendingRefresh)
    pendingRefresh = performRefresh().finally(() => {
      pendingRefresh = null;
    });
  return pendingRefresh;
}

async function performRefresh(): Promise<string | null> {
  const stored = await loadTokens();
  if (!stored) return null;
  const response = await send("/auth/refresh", {
    method: "POST",
    body: { refreshToken: stored.refreshToken, deviceId: await getDeviceId() },
    timeoutMs: 15000,
  });
  if (!response.ok) {
    if (response.status === 401) await clearTokens();
    return null;
  }
  const next = (await response.json()) as {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
  // The web session keeps its original end date, so it stays at 30 days from the first sign-in.
  await saveTokens(next, stored.sessionEndsAt);
  return next.accessToken;
}

/** Calls the API. With auth, adds the access token and retries once after a refresh. */
export async function api<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  let token: string | undefined;
  if (options.auth) {
    const stored = await loadTokens();
    if (!stored) throw new ApiError(401, "Not signed in");
    if (
      options.accountId &&
      tokenAccountId(stored.accessToken) !== options.accountId
    )
      throw new ApiError(401, "Account changed");
    token =
      stored.accessExpiresAt > Date.now()
        ? stored.accessToken
        : ((await refreshAccessToken()) ?? undefined);
    if (!token) throw new ApiError(401, "Please sign in again");
  }
  if (options.accountId && token && tokenAccountId(token) !== options.accountId)
    throw new ApiError(401, "Account changed");
  let response = await send(path, options, token);
  if (response.status === 401 && options.auth) {
    const fresh = await refreshAccessToken();
    if (!fresh) throw new ApiError(401, "Please sign in again");
    if (options.accountId && tokenAccountId(fresh) !== options.accountId)
      throw new ApiError(401, "Account changed");
    response = await send(path, options, fresh);
  }
  if (!response.ok) {
    let message = response.statusText;
    let body: unknown;
    try {
      const data = (await response.json()) as { message?: string | string[] };
      body = data;
      message = Array.isArray(data.message)
        ? data.message.join(", ")
        : (data.message ?? message);
    } catch {
      // no JSON body
    }
    throw new ApiError(response.status, message, body);
  }
  return response.status === 204
    ? (undefined as T)
    : ((await response.json()) as T);
}
