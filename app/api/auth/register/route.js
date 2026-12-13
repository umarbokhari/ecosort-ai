import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { registerSchema, formatZodError } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

/**
 * POST /api/auth/register
 * Creates a new user account:
 * 1. Rate-limit by IP
 * 2. Validate body with Zod
 * 3. Check if email is already in use (return 409)
 * 4. Hash password with bcrypt (cost 10)
 * 5. Save user in MongoDB & set HTTP-only JWT session cookie
 */
export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many sign-up attempts. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    const { name, email, password, preferredLanguage } = parsed.data;

    await connectDB();

    // Check duplicate email explicitly so we return a clean 409 message
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const createdUser = await User.create({
      name,
      email,
      passwordHash,
      preferredLanguage,
    });

    const safeUser = {
      id: String(createdUser._id),
      name: createdUser.name,
      email: createdUser.email,
      preferredLanguage: createdUser.preferredLanguage,
    };

    await setSessionCookie(safeUser);

    return NextResponse.json({ user: safeUser }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now. Please try again later." },
      { status: 500 }
    );
  }
}
