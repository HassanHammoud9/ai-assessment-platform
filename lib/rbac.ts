import type { Role } from "@/lib/roles";

const roleMap = {
  ADMIN: ["ADMIN", "MEMBER", "VIEWER"],
  MEMBER: ["MEMBER", "VIEWER"],
  VIEWER: ["VIEWER"],
} as const;

export const canUseRole = (currentRole: Role, allowed: Role[]) =>
  allowed.includes(currentRole);

export const canEdit = (role: Role) => canUseRole(role, ["ADMIN", "MEMBER"]);
export const canDelete = (role: Role) => canUseRole(role, ["ADMIN"]);
export const canRead = (role: Role) => roleMap[role].includes("VIEWER");
