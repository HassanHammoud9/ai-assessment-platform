import { ok, withErrorHandler } from "@/lib/http";
import { clearAuthCookie } from "@/lib/auth";

export async function POST() {
  return withErrorHandler(async () => {
    await clearAuthCookie();
    return ok({ loggedOut: true });
  });
}
