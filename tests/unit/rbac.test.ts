import { describe, it, expect } from "vitest";
import { canUseRole } from "@/lib/rbac";

describe("rbac", () => {
  it("allows admin-only path for admin", () => {
    expect(canUseRole("ADMIN", ["ADMIN"])).
      toBe(true);
  });

  it("blocks member from admin-only path", () => {
    expect(canUseRole("MEMBER", ["ADMIN"])).
      toBe(false);
  });

  it("allows viewer on viewer-enabled path", () => {
    expect(canUseRole("VIEWER", ["ADMIN", "MEMBER", "VIEWER"]))
      .toBe(true);
  });
});
