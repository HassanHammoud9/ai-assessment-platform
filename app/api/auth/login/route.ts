import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { loginSchema } from "@/lib/validation";
import { loginUser } from "@/services/user.service";
import { setAuthCookie, signToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const payload = loginSchema.parse(await request.json());
    const user = await loginUser(payload);

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    await setAuthCookie(token);

    return ok({ id: user.id, email: user.email, name: user.name, role: user.role });
  });
}
