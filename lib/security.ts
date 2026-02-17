import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const getAllowedOrigins = () => {
  const configured = process.env.CORS_ORIGINS?.split(",").map((origin) => origin.trim()).filter(Boolean);
  return configured?.length ? configured : ["http://localhost:3000"];
};

const setCorsHeaders = (response: NextResponse, origin: string) => {
  response.headers.set("Access-Control-Allow-Origin", origin);
  response.headers.set("Access-Control-Allow-Credentials", "true");
  response.headers.set("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
};

const setSecurityHeaders = (response: NextResponse) => {
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline';");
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
  return !getAllowedOrigins().includes(origin);
};
