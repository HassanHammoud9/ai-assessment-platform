import { NextRequest } from "next/server";
import { ok, withErrorHandler } from "@/lib/http";
import { registerSchema } from "@/lib/validation";
import { registerUser } from "@/services/user.service";
import { setAuthCookie, signToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  return withErrorHandler(async () => {
    const payload = registerSchema.parse(await request.json());
    const user = await registerUser(payload);

    const token = signToken({ userId: user.id, email: user.email, role: user.role });
    await setAuthCookie(token);

    return ok({ id: user.id, email: user.email, name: user.name, role: user.role }, 201);
  });
}
