import { NextRequest } from "next/server";
import { assertNoRoleField, ok, withErrorHandler } from "@/lib/http";
import { requireAuth } from "@/lib/guards";
import { updateUserSchema } from "@/lib/validation";
import { updateUserProfile } from "@/services/user.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    const payload = await request.json();
    assertNoRoleField(payload);

    const input = updateUserSchema.parse(payload);
    const { id } = await context.params;
    const user = await updateUserProfile(actor, id, input);
    return ok(user);
  });
}
