import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { updateEventSchema } from "@/lib/validation";
import { deleteEvent, getEvent, updateEvent } from "@/services/events.service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    await requireAuth(request);
    const { id } = await context.params;
    const event = await getEvent(id);
    return ok(event);
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN", "MEMBER"]);

    const input = updateEventSchema.parse(await request.json());
    const { id } = await context.params;
    const event = await updateEvent(actor, id, input);
    return ok(event);
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN"]);

    const { id } = await context.params;
    await deleteEvent(id);
    return ok({ deleted: true });
  });
}
