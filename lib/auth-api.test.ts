import { describe, it, expect, vi, beforeEach } from "vitest";

const { getUser, single, createClient } = vi.hoisted(() => {
  const getUser = vi.fn();
  const single = vi.fn();
  const createClient = vi.fn();
  return { getUser, single, createClient };
});

vi.mock("@supabase/supabase-js", () => ({ createClient }));

import { verifyToken } from "./auth-api";

function makeReq(auth?: string) {
  return {
    headers: {
      get: (k: string) => (k === "Authorization" ? (auth ?? null) : null),
    },
  } as unknown as Request;
}

describe("verifyToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createClient.mockReturnValue({
      auth: { getUser },
      from: vi.fn(() => ({ select: () => ({ eq: () => ({ single }) }) })),
    });
  });

  it("null sin Bearer", async () => {
    expect(await verifyToken(makeReq())).toBeNull();
  });

  it("lee el profile con anon key + token del usuario, sin service role", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "u1" } } });
    single.mockResolvedValue({ data: { id: "u1", role: "member" } });

    const profile = await verifyToken(makeReq("Bearer tok123"));

    const calledWithToken = createClient.mock.calls.some(
      (c) => c[2]?.global?.headers?.Authorization === "Bearer tok123"
    );
    expect(calledWithToken).toBe(true);
    expect(profile).toEqual({ id: "u1", role: "member" });
  });
});
