import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { buildOptionsResponse, buildSecurityResponse, isBlockedOrigin } from "@/lib/security";

export function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/api")) {
    return buildSecurityResponse(request);
  }

  if (request.method === "OPTIONS") {
    return buildOptionsResponse(request);
  }

  if (isBlockedOrigin(request)) {
    return NextResponse.json({ error: { code: "CORS_BLOCKED", message: "Origin not allowed" } }, { status: 403 });
  }

  return buildSecurityResponse(request);
}

export const config = {
  matcher: ["/api/:path*", "/((?!_next/static|_next/image|favicon.ico).*)"],
};
