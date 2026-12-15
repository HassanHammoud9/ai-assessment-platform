import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { createInventorySchema, inventoryQuerySchema } from "@/lib/validation";
import { createInventoryItem, listInventory } from "@/services/inventory.service";

export async function GET(request: NextRequest) {
  return withErrorHandler(async () => {
    await requireAuth(request);
    const input = inventoryQuerySchema.parse({
      q: request.nextUrl.searchParams.get("q") ?? undefined,
      category: request.nextUrl.searchParams.get("category") ?? undefined,
      status: request.nextUrl.searchParams.get("status") ?? undefined,
    });

    const items = await listInventory(input);
    return ok(items);
  });
}

export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN", "MEMBER"]);

    const input = createInventorySchema.parse(await request.json());
    const item = await createInventoryItem(actor, input);
    return ok(item, 201);
  });
}
