import { db } from "@/lib/db";
import { ApiError } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { requireOwnershipOrAdmin } from "@/lib/guards";
import type { SessionUser } from "@/lib/types";
import type { Role } from "@/lib/roles";

export const registerUser = async (input: {
  email: string;
  name: string;
  password: string;
}) => {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ApiError("Email already exists", 409, "EMAIL_EXISTS");
  }

  const passwordHash = await hashPassword(input.password);
  return db.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash,
      role: "MEMBER",
    },
  });
};

export const loginUser = async (input: { email: string; password: string }) => {
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new ApiError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  const isValid = await verifyPassword(input.password, user.passwordHash);
  if (!isValid) {
    throw new ApiError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  return user;
};

export const getUserProfile = (userId: string) =>
  db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

export const updateUserProfile = async (
  actor: SessionUser,
  targetUserId: string,
  input: { name?: string; email?: string },
) => {
  const target = await db.user.findUnique({ where: { id: targetUserId } });
  if (!target) {
    throw new ApiError("User not found", 404, "NOT_FOUND");
  }

  requireOwnershipOrAdmin(actor.userId, target.id, actor.role);

  return db.user.update({
    where: { id: targetUserId },
    data: {
      ...(input.name ? { name: input.name } : {}),
      ...(input.email ? { email: input.email } : {}),
    },
    select: { id: true, email: true, name: true, role: true, updatedAt: true },
  });
};

export const updateUserRole = async (targetUserId: string, role: Role) => {
  const target = await db.user.findUnique({ where: { id: targetUserId } });
  if (!target) {
    throw new ApiError("User not found", 404, "NOT_FOUND");
  }

  return db.user.update({
    where: { id: targetUserId },
    data: { role },
    select: { id: true, email: true, name: true, role: true, updatedAt: true },
  });
};
