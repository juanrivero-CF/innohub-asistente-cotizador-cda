import { describe, it, expect, vi, beforeEach } from "vitest";

const {
  maybeSingle,
  insert,
  update,
  updateEq,
  selectEq,
  getUser,
  createClient,
  createServiceRoleClient,
} = vi.hoisted(() => {
  const maybeSingle = vi.fn().mockResolvedValue({ data: null });
  const updateEq = vi.fn().mockResolvedValue({ error: null });
  const update = vi.fn(() => ({ eq: updateEq }));
  const insert = vi.fn().mockResolvedValue({ error: null });
  const selectEq = vi.fn(() => ({ maybeSingle }));
  const select = vi.fn(() => ({ eq: selectEq }));

  const getUser = vi.fn().mockResolvedValue({
    data: {
      user: { id: "u1", email: "a@comunidadfeliz.cl", user_metadata: {} },
    },
  });

  const createClient = vi.fn().mockResolvedValue({
    auth: { getUser },
    from: vi.fn(() => ({ select, insert, update })),
  });

  const createServiceRoleClient = vi.fn();

  return {
    maybeSingle,
    insert,
    update,
    updateEq,
    selectEq,
    getUser,
    createClient,
    createServiceRoleClient,
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient,
  createServiceRoleClient,
}));
vi.mock("@/lib/auth", () => ({ getInitialRole: () => "member" }));
vi.mock("@/lib/access-log", () => ({ fireAccessLog: vi.fn() }));

import { POST } from "./route";

describe("POST /api/auth/profile", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Restore default implementations after clearAllMocks wipes them
    maybeSingle.mockResolvedValue({ data: null });
    insert.mockResolvedValue({ error: null });
    updateEq.mockResolvedValue({ error: null });
    update.mockReturnValue({ eq: updateEq });
    selectEq.mockReturnValue({ maybeSingle });

    const select = vi.fn(() => ({ eq: selectEq }));

    getUser.mockResolvedValue({
      data: {
        user: { id: "u1", email: "a@comunidadfeliz.cl", user_metadata: {} },
      },
    });

    createClient.mockResolvedValue({
      auth: { getUser },
      from: vi.fn(() => ({ select, insert, update })),
    });
  });

  it("nuevo usuario: llama insert con role y NO llama update ni service role", async () => {
    // maybeSingle returns null → new user (first login)
    maybeSingle.mockResolvedValue({ data: null });

    const res = await POST();

    expect(createServiceRoleClient).not.toHaveBeenCalled();
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "u1",
        email: "a@comunidadfeliz.cl",
        role: "member",
      })
    );
    expect(update).not.toHaveBeenCalled();
    expect(res.status).toBe(200);
  });

  it("usuario existente: llama update SIN role y NO llama insert", async () => {
    // maybeSingle returns existing profile → subsequent login
    maybeSingle.mockResolvedValue({ data: { id: "u1" } });

    const res = await POST();

    expect(update).toHaveBeenCalled();
    // The update payload must NOT contain a `role` key (no overwrite on re-login)
    const updatePayload = (
      update.mock.calls as unknown as [Record<string, unknown>][]
    )[0][0];
    expect(Object.keys(updatePayload)).not.toContain("role");
    expect(insert).not.toHaveBeenCalled();
    expect(createServiceRoleClient).not.toHaveBeenCalled();
    expect(res.status).toBe(200);
  });

  it("401 si no hay usuario autenticado", async () => {
    getUser.mockResolvedValue({ data: { user: null } });

    const res = await POST();

    expect(res.status).toBe(401);
  });
});
