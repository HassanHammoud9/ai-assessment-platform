import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { createEventSchema, eventQuerySchema } from "@/lib/validation";
import { createEvent, listEvents } from "@/services/events.service";

export async function GET(request: NextRequest) {
  return withErrorHandler(async () => {
    await requireAuth(request);

    const input = eventQuerySchema.parse({
      q: request.nextUrl.searchParams.get("q") ?? undefined,
      location: request.nextUrl.searchParams.get("location") ?? undefined,
      from: request.nextUrl.searchParams.get("from") ?? undefined,
      to: request.nextUrl.searchParams.get("to") ?? undefined,
    });

    const events = await listEvents(input);
    return ok(events);
  });
}

export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN", "MEMBER"]);

    const input = createEventSchema.parse(await request.json());
    const event = await createEvent(actor, input);
    return ok(event, 201);
  });
}
