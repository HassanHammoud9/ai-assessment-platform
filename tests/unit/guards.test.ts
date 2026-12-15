import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextRequest } from "next/server";
import { ApiError } from "@/lib/errors";

const mockFindUnique = vi.fn();
const mockGetSessionUser = vi.fn();

vi.mock("@/lib/db", () => ({
  db: { user: { findUnique: (...args: unknown[]) => mockFindUnique(...args) } },
}));

vi.mock("@/lib/auth", () => ({
  getSessionUser: (...args: unknown[]) => mockGetSessionUser(...args),
}));

import { requireAuth } from "@/lib/guards";

const request = {} as NextRequest;

describe("requireAuth", () => {
  beforeEach(() => {
    mockFindUnique.mockReset();
    mockGetSessionUser.mockReset();
  });

  it("rejects requests without a valid session", async () => {
    mockGetSessionUser.mockReturnValue(null);
    await expect(requireAuth(request)).rejects.toMatchObject({ status: 401 });
    expect(mockFindUnique).not.toHaveBeenCalled();
  });

  it("uses the current DB role, not the role stored in the token", async () => {
    mockGetSessionUser.mockReturnValue({ userId: "u1", email: "a@x.com", role: "ADMIN" });
    mockFindUnique.mockResolvedValue({ id: "u1", email: "a@x.com", role: "VIEWER" });

    await expect(requireAuth(request)).resolves.toEqual({
      userId: "u1",
      email: "a@x.com",
      role: "VIEWER",
    });
  });

  it("rejects tokens for users that no longer exist", async () => {
    mockGetSessionUser.mockReturnValue({ userId: "gone", email: "g@x.com", role: "ADMIN" });
    mockFindUnique.mockResolvedValue(null);

    await expect(requireAuth(request)).rejects.toBeInstanceOf(ApiError);
  });
});
