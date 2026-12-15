import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth, requireRole } from "@/lib/guards";
import { suggestWithAi } from "@/lib/ai";

export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const actor = await requireAuth(request);
    requireRole(actor.role, ["ADMIN", "MEMBER"]);

    const suggestion = await suggestWithAi(await request.json());
    return ok(suggestion);
  });
}
