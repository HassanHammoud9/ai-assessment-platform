import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { respondEventSchema } from "@/lib/validation";
import { respondToEvent } from "@/services/events.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN", "MEMBER"]);

    const input = respondEventSchema.parse(await request.json());
    const { id } = await context.params;
    const response = await respondToEvent(actor, id, input.status);
    return ok(response);
  });
}
