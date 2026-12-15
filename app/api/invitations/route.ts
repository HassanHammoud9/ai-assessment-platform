import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { createInvitationSchema } from "@/lib/validation";
import { createInvitation } from "@/services/invitation.service";

export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN", "MEMBER"]);

    const input = createInvitationSchema.parse(await request.json());
    const invitation = await createInvitation({ ...input, invitedById: actor.userId });
    return ok(invitation, 201);
  });
}
