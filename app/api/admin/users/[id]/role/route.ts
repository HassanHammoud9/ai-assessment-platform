import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { adminUpdateRoleSchema } from "@/lib/validation";
import { updateUserRole } from "@/services/user.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN"]);

    const input = adminUpdateRoleSchema.parse(await request.json());
    const { id } = await context.params;
    const user = await updateUserRole(id, input.role);
    return ok(user);
  });
}
