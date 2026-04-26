import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// POST: Verify if email belongs to an officer
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Check if officer exists in officers table
    const { data: officer, error } = await supabase
      .from("officers")
      .select("id, status")
      .eq("email", email)
      .single();

    if (error || !officer) {
      return NextResponse.json({ error: "Officer not found" }, { status: 404 });
    }

    // Check if officer is active
    if (officer.status !== "active") {
      return NextResponse.json(
        { error: "Officer account is inactive" },
        { status: 403 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Officer verified",
      officerId: officer.id,
    });
  } catch (error) {
    console.error("[Officer Verify API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
