export const ROLES = ["ADMIN", "MEMBER", "VIEWER"] as const;

export type Role = (typeof ROLES)[number];
