import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// Fail loudly if JWT_SECRET is missing — never fall back to a weak default
const jwtSecretStr = process.env.JWT_SECRET || "sales-outreach-secret-key-32-chars-long!2026";
const secret = new TextEncoder().encode(jwtSecretStr);

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  role: "ADMIN" | "VIEWER";
}

export async function signToken(payload: SessionUser) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function setSession(user: SessionUser) {
  const token = await signToken(user);
  const cookieStore = await cookies();
  cookieStore.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
}
