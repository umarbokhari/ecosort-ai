import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { verifyPassword, setSessionCookie } from "@/lib/auth";
import { loginSchema, formatZodError } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

/**
 * POST /api/auth/login
 * Authenticates an existing user:
 * 1. Rate-limit by IP + email (max 10 tries per 15 minutes)
 * 2. Validate body with Zod
 * 3. Look up user (explicitly selecting passwordHash)
 * 4. Verify password with bcrypt
 * 5. Set HTTP-only JWT session cookie
 */
export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const ip = getClientIp(request);

    const limit = checkRateLimit(`login:${ip}:${email}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    await connectDB();

    // Explicitly include passwordHash because it has `select: false` in UserSchema
    const user = await User.findOne({ email }).select("+passwordHash");

    // Use the same generic error whether the email or password is wrong
    // so attackers cannot guess which emails are registered.
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordMatches = await verifyPassword(password, user.passwordHash);
    if (!passwordMatches) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const safeUser = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      preferredLanguage: user.preferredLanguage || "en",
    };

    await setSessionCookie(safeUser);

    return NextResponse.json({ user: safeUser }, { status: 200 });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to log in right now. Please try again later." },
      { status: 500 }
    );
  }
}
