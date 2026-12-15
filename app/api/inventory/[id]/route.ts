import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { updateInventorySchema } from "@/lib/validation";
import {
  deleteInventoryItem,
  getInventoryItem,
  updateInventoryItem,
} from "@/services/inventory.service";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    await requireAuth(request);
    const { id } = await context.params;
    const item = await getInventoryItem(id);
    return ok(item);
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN", "MEMBER"]);

    const { id } = await context.params;
    const input = updateInventorySchema.parse(await request.json());
    const item = await updateInventoryItem(actor, id, input);
    return ok(item);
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
    await deleteInventoryItem(id);
    return ok({ deleted: true });
  });
}
