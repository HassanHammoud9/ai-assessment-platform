import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { requireAuth } from "@/lib/guards";
import { getUserProfile } from "@/services/user.service";

export async function GET(request: NextRequest) {
  return withErrorHandler(async () => {
    const session = await requireAuth(request);
    const user = await getUserProfile(session.userId);
    return ok(user);
  });
}
