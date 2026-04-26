import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";

// Admin client for auth operations
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || "",
);

// PUT: Update officer (admin only)
export async function PUT(
  req: NextRequest,
  { params }: { params: { officerId: string } },
) {
  try {
    const { officerId } = params;
    const { fullName, phoneNumber, station, status } = await req.json();

    if (!fullName && !phoneNumber && !station && !status) {
      return NextResponse.json(
        { error: "At least one field must be provided to update" },
        { status: 400 },
      );
    }

    const updateData: any = {};
    if (fullName) updateData.full_name = fullName;
    if (phoneNumber) updateData.phone_number = phoneNumber;
    if (station) updateData.station = station;
    if (status) updateData.status = status;
    updateData.updated_at = new Date().toISOString();

    const { data: officer, error } = await supabase
      .from("officers")
      .update(updateData)
      .eq("id", officerId)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to update officer", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Officer updated successfully",
        officer: {
          id: officer.id,
          email: officer.email,
          fullName: officer.full_name,
          station: officer.station,
          status: officer.status,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Officers API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// DELETE: Deactivate or permanently delete officer (admin only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { officerId: string } },
) {
  try {
    const { officerId } = params;
    const { searchParams } = new URL(req.url);
    const permanent = searchParams.get("permanent") === "true";

    if (permanent) {
      // Permanently delete: remove from database and auth
      console.log("[Officers API] Permanently deleting officer:", officerId);

      // First, delete from database
      const { error: dbError } = await supabase
        .from("officers")
        .delete()
        .eq("id", officerId);

      if (dbError) {
        console.error("[Officers API] Database deletion error:", dbError);
        return NextResponse.json(
          { error: "Failed to delete officer record", details: dbError },
          { status: 500 },
        );
      }

      // Then, delete from auth
      const { error: authError } =
        await supabaseAdmin.auth.admin.deleteUser(officerId);

      if (authError) {
        console.error("[Officers API] Auth deletion error:", authError);
        // Log but don't fail - officer record is already deleted
        console.warn(
          "[Officers API] Officer record deleted but auth user deletion failed",
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: "Officer permanently deleted",
        },
        { status: 200 },
      );
    } else {
      // Just deactivate (set status to inactive)
      const { data: officer, error } = await supabase
        .from("officers")
        .update({ status: "inactive" })
        .eq("id", officerId)
        .select()
        .single();

      if (error) {
        return NextResponse.json(
          { error: "Failed to deactivate officer", details: error },
          { status: 500 },
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: "Officer deactivated successfully",
        },
        { status: 200 },
      );
    }
  } catch (error) {
    console.error("[Officers API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// POST: Reset officer password (admin only)
export async function POST(
  req: NextRequest,
  { params }: { params: { officerId: string } },
) {
  try {
    const { officerId } = params;
    const { newPassword } = await req.json();

    if (!newPassword) {
      return NextResponse.json(
        { error: "New password is required" },
        { status: 400 },
      );
    }

    const passwordHash = await hashPassword(newPassword);

    const { data: officer, error } = await supabase
      .from("officers")
      .update({
        password_hash: passwordHash,
        password_reset_required: false,
      })
      .eq("id", officerId)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to reset password", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Officer password reset successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Officers API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
