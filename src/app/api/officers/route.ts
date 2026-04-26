import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Create a Supabase admin client for server-side operations
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "",
);

// GET: List all officers
export async function GET(req: NextRequest) {
  try {
    const { data: officers, error } = await supabaseAdmin
      .from("officers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch officers", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json({
      officers:
        officers?.map((o: any) => ({
          id: o.id,
          email: o.email,
          fullName: o.full_name,
          phoneNumber: o.phone_number,
          station: o.station,
          status: o.status,
          createdBy: o.created_by,
          createdAt: o.created_at,
          lastLogin: o.last_login,
        })) || [],
    });
  } catch (error) {
    console.error("[Officers API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// POST: Create new officer (admin only)
export async function POST(req: NextRequest) {
  try {
    const { email, fullName, phoneNumber, station, password, adminEmail } =
      await req.json();

    if (!email || !fullName || !password || !adminEmail) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: email, fullName, password, adminEmail",
        },
        { status: 400 },
      );
    }

    // Create user in Supabase Auth first
    const { data: authUser, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) {
      if (authError.message.includes("already exists")) {
        return NextResponse.json(
          { error: "Officer with this email already exists" },
          { status: 409 },
        );
      }
      return NextResponse.json(
        { error: "Failed to create authentication user", details: authError },
        { status: 500 },
      );
    }

    // Create officer record in database
    const officerData = {
      id: authUser.user.id, // Use same ID as auth user
      email,
      full_name: fullName,
      phone_number: phoneNumber || null,
      station: station || null,
      status: "active",
      created_by: adminEmail,
      created_at: new Date().toISOString(),
    };

    console.log("[Officers API] Inserting officer data:", officerData);

    const { data: officer, error: dbError } = await supabaseAdmin
      .from("officers")
      .insert([officerData])
      .select()
      .single();

    if (dbError) {
      // Cleanup: delete the auth user if database insert fails
      console.error("[Officers API] Database insert error:", dbError);
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);

      return NextResponse.json(
        {
          error: "Failed to create officer record",
          details: dbError.message || String(dbError),
          code: dbError.code,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Officer created successfully",
        officer: {
          id: officer.id,
          email: officer.email,
          fullName: officer.full_name,
          station: officer.station,
          status: officer.status,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[Officers API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
