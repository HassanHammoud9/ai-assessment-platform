import type { Role } from "@/lib/roles";

export type SessionUser = {
  userId: string;
  email: string;
  role: Role;
};
