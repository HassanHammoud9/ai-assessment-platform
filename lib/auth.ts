import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import type { SessionUser } from "@/lib/types";

const JWT_COOKIE = "session_token";
const JWT_MAX_AGE_SECONDS = 60 * 60 * 24;
const SALT_ROUNDS = 12;

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is required");
  }
  return secret;
};

export const hashPassword = (password: string) => bcrypt.hash(password, SALT_ROUNDS);

export const verifyPassword = (password: string, hash: string) =>
  bcrypt.compare(password, hash);

export const signToken = (user: SessionUser) =>
  jwt.sign(user, getJwtSecret(), { expiresIn: JWT_MAX_AGE_SECONDS });

export const verifyToken = (token: string): SessionUser | null => {
  try {
    return jwt.verify(token, getJwtSecret()) as SessionUser;
  } catch {
    return null;
  }
};

export const getTokenFromRequest = (request: NextRequest) =>
  request.cookies.get(JWT_COOKIE)?.value ?? null;

export const getSessionUser = (request: NextRequest) => {
  const token = getTokenFromRequest(request);
  if (!token) {
    return null;
  }
  return verifyToken(token);
};

export const setAuthCookie = async (token: string) => {
  const cookieStore = await cookies();
  cookieStore.set(JWT_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: JWT_MAX_AGE_SECONDS,
  });
};

export const clearAuthCookie = async () => {
  const cookieStore = await cookies();
  cookieStore.delete(JWT_COOKIE);
};
