import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const DEFAULT_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
];

const getAllowedOrigins = () => {
  const configured = process.env.CORS_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean);
  return configured?.length ? configured : DEFAULT_ORIGINS;
};

const setCorsHeaders = (response: NextResponse, origin: string) => {
  response.headers.set("Access-Control-Allow-Origin", origin);
  response.headers.set("Access-Control-Allow-Credentials", "true");
  response.headers.set("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
};

const getCspHeader = () => {
  const isDevelopment = process.env.NODE_ENV !== "production";
  const scriptSrc = isDevelopment
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval';"
    : "script-src 'self' 'unsafe-inline';";
  const connectSrc = isDevelopment
    ? "connect-src 'self' ws: wss: http: https:;"
    : "connect-src 'self' https:;";

  return [
    "default-src 'self';",
    scriptSrc,
    "style-src 'self' 'unsafe-inline';",
    "img-src 'self' data: blob:;",
    "font-src 'self' data:;",
    connectSrc,
    "base-uri 'self';",
    "form-action 'self';",
    "frame-ancestors 'none';",
  ].join(" ");
};

const setSecurityHeaders = (response: NextResponse) => {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Content-Security-Policy", getCspHeader());
};

export const buildSecurityResponse = (request: NextRequest) => {
  const response = NextResponse.next();
  const origin = request.headers.get("origin");
  const allowedOrigins = getAllowedOrigins();

  if (origin && allowedOrigins.includes(origin)) {
    setCorsHeaders(response, origin);
  }

  setSecurityHeaders(response);
  return response;
};

export const buildOptionsResponse = (request: NextRequest) => {
  const response = new NextResponse(null, { status: 204 });
  const origin = request.headers.get("origin");
  const allowedOrigins = getAllowedOrigins();

  if (origin && allowedOrigins.includes(origin)) {
    setCorsHeaders(response, origin);
  }

  setSecurityHeaders(response);
  return response;
};

export const isBlockedOrigin = (request: NextRequest) => {
  const origin = request.headers.get("origin");
  if (!origin) {
    return false;
  }

  const requestOrigin = request.nextUrl.origin;
  if (origin === requestOrigin) {
    return false;
  }

  return !getAllowedOrigins().includes(origin);
};
