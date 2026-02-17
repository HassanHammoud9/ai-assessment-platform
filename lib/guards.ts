import type { NextRequest } from "next/server";
import { ApiError } from "@/lib/errors";
import { getSessionUser } from "@/lib/auth";
import { canUseRole } from "@/lib/rbac";
import type { Role } from "@/lib/roles";

export const requireAuth = (request: NextRequest) => {
  const user = getSessionUser(request);
  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED");
  }
  return user;
};

export const requireRole = (role: Role, allowed: Role[]) => {
  if (!canUseRole(role, allowed)) {
    throw new ApiError("Forbidden", 403, "FORBIDDEN");
  }
};

export const requireOwnershipOrAdmin = (userId: string, ownerId: string, role: Role) => {
  if (role === "ADMIN") {
    return;
  }
  if (userId !== ownerId) {
    throw new ApiError("Forbidden", 403, "FORBIDDEN");
  }
};
