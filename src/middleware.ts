import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/logout", "/api/cron", "/email", "/images"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public assets and paths through without any auth check
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    /\.(png|jpg|jpeg|gif|webp|svg|ico)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  // For API routes — require a valid session token
  if (pathname.startsWith("/api/")) {
    const token = request.cookies.get("session")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
    }
    // Forward verified identity to route handlers via read-only headers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-user-id", user.id);
    requestHeaders.set("x-user-role", user.role);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  // For page routes — redirect unauthenticated users to login
  const token = request.cookies.get("session")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const user = await verifyToken(token);
  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Strict route protection: Non-admins cannot access /admin
  if (pathname.startsWith("/admin") && user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|email/|images/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)"],
};
