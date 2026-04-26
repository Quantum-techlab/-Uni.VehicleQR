import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Helper function to hash passwords (using simple approach)
// In production, use bcryptjs: npm install bcryptjs
async function hashPassword(password: string): Promise<string> {
  // For now, using a simple hash. In production, use bcrypt!
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex;
}

async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const hashedInput = await hashPassword(password);
  return hashedInput === hash;
}

// POST: Officer login
export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    // Fetch officer by email
    const { data: officer, error: fetchError } = await supabase
      .from("officers")
      .select("*")
      .eq("email", email)
      .single();

    if (fetchError || !officer) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    // Check if officer is active
    if (officer.status !== "active") {
      return NextResponse.json(
        { error: "Officer account is inactive" },
        { status: 403 },
      );
    }

    // Verify password
    const passwordMatch = await verifyPassword(password, officer.password_hash);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }

    // Update last login
    await supabase
      .from("officers")
      .update({ last_login: new Date().toISOString() })
      .eq("id", officer.id);

    // Create session token (simple JWT-like token)
    const token = Buffer.from(
      JSON.stringify({
        id: officer.id,
        email: officer.email,
        fullName: officer.full_name,
        station: officer.station,
        iat: Date.now(),
        exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      }),
    ).toString("base64");

    return NextResponse.json(
      {
        success: true,
        officer: {
          id: officer.id,
          email: officer.email,
          fullName: officer.full_name,
          station: officer.station,
          phoneNumber: officer.phone_number,
          status: officer.status,
        },
        token,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Officer Login API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
