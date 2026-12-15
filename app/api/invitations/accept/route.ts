import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth } from "@/lib/guards";
import { acceptInvitationSchema } from "@/lib/validation";
import { acceptInvitation } from "@/services/invitation.service";

export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    const input = acceptInvitationSchema.parse(await request.json());
    const invitation = await acceptInvitation(actor.userId, input.token);
    return ok(invitation);
  });
}
