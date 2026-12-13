import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getCurrentUser, setSessionCookie } from "@/lib/auth";
import { updateProfileSchema, formatZodError } from "@/lib/validators";

/**
 * GET /api/auth/me
 * Returns the currently logged-in user's safe profile data.
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return NextResponse.json(
      { error: "Unable to load profile right now." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/auth/me
 * Updates the logged-in user's name and preferredLanguage ("en" | "ur")
 * and refreshes the JWT session cookie so UI updates immediately.
 */
export async function PATCH(request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: formatZodError(parsed.error) },
        { status: 400 }
      );
    }

    await connectDB();

    const updated = await User.findByIdAndUpdate(
      currentUser.id,
      {
        name: parsed.data.name,
        preferredLanguage: parsed.data.preferredLanguage,
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    const safeUser = {
      id: String(updated._id),
      name: updated.name,
      email: updated.email,
      preferredLanguage: updated.preferredLanguage || "en",
    };

    await setSessionCookie(safeUser);

    return NextResponse.json({ user: safeUser }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/auth/me error:", error);
    return NextResponse.json(
      { error: "Unable to update profile right now." },
      { status: 500 }
    );
  }
}
