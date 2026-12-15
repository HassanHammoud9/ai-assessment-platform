import { describe, it, expect } from "vitest";
import { ApiError } from "@/lib/errors";
import { assertNoRoleField } from "@/lib/http";

describe("role escalation protection", () => {
  it("throws when role is included in generic patch payload", () => {
    expect(() => assertNoRoleField({ role: "ADMIN" })).toThrow(ApiError);
  });

  it("allows payload with non-role fields", () => {
    expect(() => assertNoRoleField({ name: "New Name" })).not.toThrow();
  });
});
