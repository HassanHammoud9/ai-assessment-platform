import type { NextRequest } from "next/server";
import { ApiError } from "@/lib/errors";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import type { SessionUser } from "@/lib/types";
import { canUseRole } from "@/lib/rbac";
import type { Role } from "@/lib/roles";

// The JWT only proves identity. Role is re-read from the database on every
// request so that role changes (or deleted users) take effect immediately
// instead of waiting for the token to expire.
export const requireAuth = async (request: NextRequest): Promise<SessionUser> => {
  const session = getSessionUser(request);
  if (!session) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED");
  }

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, role: true },
  });
  if (!user) {
    throw new ApiError("Unauthorized", 401, "UNAUTHORIZED");
  }

  return { userId: user.id, email: user.email, role: user.role };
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
