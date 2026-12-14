import { NextRequest, NextResponse } from "next/server";
import { setSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin@gmail.com";

// 10 attempts per 15-minute window per IP
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    // Rate limit by IP address
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const { allowed, remaining, resetAt } = rateLimit(
      `login:${ip}`,
      RATE_LIMIT,
      RATE_WINDOW_MS
    );

    if (!allowed) {
      const retryAfterSecs = Math.ceil((resetAt - Date.now()) / 1000);
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfterSecs),
            "X-RateLimit-Limit": String(RATE_LIMIT),
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Basic length guards to prevent abuse
    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      username.length > 100 ||
      password.length > 200
    ) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    if (/\s/.test(username)) {
      return NextResponse.json(
        { error: "Spaces are not allowed in email. Please remove gap." },
        { status: 400 }
      );
    }

    const identifier = username.toLowerCase().trim();

    if (identifier !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        {
          status: 401,
          headers: { "X-RateLimit-Remaining": String(remaining) },
        }
      );
    }

    const user = {
      id: "admin-datacrumbs",
      username: "admin",
      email: ADMIN_EMAIL,
      role: "ADMIN" as const,
    };

    await setSession(user);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
