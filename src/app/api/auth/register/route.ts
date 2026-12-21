import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const city = String(body.city || "").trim();
    const password = String(body.password || "");
    const rawRole = String(body.role || "investor").trim().toLowerCase();
    // Never permit self-registration as admin or crm
    const assignedRole: "investor" | "broker" | "owner" =
      rawRole === "broker" ? "broker" : rawRole === "owner" ? "owner" : "investor";

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (min 6 chars) are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const res = db
      .prepare(
        "INSERT INTO users (name, email, phone, city, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .run(name, email, phone, city, hashPassword(password), assignedRole);

    const user = {
      id: Number(res.lastInsertRowid),
      name,
      email,
      phone,
      city,
      role: assignedRole,
    };

    const token = createSessionToken(user);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
