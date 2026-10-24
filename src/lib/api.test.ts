import { api } from "./api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({
  loadTokens: vi.fn(),
  clearTokens: vi.fn(),
  getDeviceId: vi.fn(),
  saveTokens: vi.fn(),
  tokenAccountId: vi.fn(),
}));
vi.mock("@/lib/tokens", () => session);

beforeEach(() => {
  vi.useFakeTimers();
  session.loadTokens.mockResolvedValue({
    accessToken: "account-a",
    accessExpiresAt: Date.now() + 60000,
  });
  session.tokenAccountId.mockImplementation((token: string) => token);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("bounded account-owned sync requests", () => {
  it("aborts a disconnected request instead of stalling the serialized queue", async () => {
    const fetch = vi.fn(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal.addEventListener("abort", () =>
            reject(new Error("Timed out")),
          );
        }),
    );
    vi.stubGlobal("fetch", fetch);
    const request = api("/health/metrics", {
      auth: true,
      accountId: "account-a",
      timeoutMs: 15000,
    });
    const assertion = expect(request).rejects.toThrow("Timed out");
    await vi.advanceTimersByTimeAsync(15000);
    await assertion;
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  });
  it("also aborts a stalled response body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url, init) => ({
        status: 200,
        statusText: "OK",
        headers: new Headers(),
        arrayBuffer: () =>
          new Promise((_resolve, reject) => {
            init.signal.addEventListener("abort", () =>
              reject(new Error("Body timed out")),
            );
          }),
      })),
    );
    const assertion = expect(
      api("/health/day", { timeoutMs: 15000 }),
    ).rejects.toThrow("Body timed out");
    await vi.advanceTimersByTimeAsync(15000);
    await assertion;
  });
  it("does not send the previous account queue under a different session", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    session.loadTokens.mockResolvedValue({
      accessToken: "account-b",
      accessExpiresAt: Date.now() + 60000,
    });
    await expect(
      api("/health/metrics", {
        auth: true,
        accountId: "account-a",
        timeoutMs: 15000,
      }),
    ).rejects.toThrow("Account changed");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("preserves JSON responses and clears the timeout after success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response('{"date":"2026-10-10"}', { status: 200 })),
    );
    expect(await api("/health/day", { timeoutMs: 15000 })).toEqual({
      date: "2026-10-10",
    });
    expect(vi.getTimerCount()).toBe(0);
  });
  it("handles empty acknowledgements without constructing an invalid body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 204 })),
    );
    expect(await api("/health/day", { timeoutMs: 15000 })).toBeUndefined();
  });
});
