import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// PUT: Update blacklist status for a specific driver
export async function PUT(
  req: NextRequest,
  { params }: { params: { driverId: string } },
) {
  try {
    const { driverId } = params;
    const { status, adminEmail } = await req.json();

    if (!status || !adminEmail) {
      return NextResponse.json(
        { error: "Missing required fields: status, adminEmail" },
        { status: 400 },
      );
    }

    if (!["active", "suspended", "blacklisted", "inactive"].includes(status)) {
      return NextResponse.json(
        {
          error:
            "Invalid status. Must be 'active', 'suspended', 'blacklisted', or 'inactive'",
        },
        { status: 400 },
      );
    }

    // If setting to active, clear blacklist fields
    const updateData: any = {
      status,
      updated_by: adminEmail,
      updated_at: new Date().toISOString(),
    };

    if (status === "active") {
      updateData.is_blacklisted = false;
      updateData.blacklist_reason = null;
      updateData.blacklist_date = null;
      updateData.blacklist_by = null;
    }

    const { data: driver, error: updateError } = await supabase
      .from("drivers")
      .update(updateData)
      .eq("id", driverId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to update driver status", details: updateError },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Driver status updated to ${status}`,
        driver,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Blacklist API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// DELETE: Remove driver from blacklist
export async function DELETE(
  req: NextRequest,
  { params }: { params: { driverId: string } },
) {
  try {
    const { driverId } = params;
    const { adminEmail } = await req.json();

    if (!adminEmail) {
      return NextResponse.json(
        { error: "Missing required field: adminEmail" },
        { status: 400 },
      );
    }

    const { data: driver, error: updateError } = await supabase
      .from("drivers")
      .update({
        status: "active",
        is_blacklisted: false,
        blacklist_reason: null,
        blacklist_date: null,
        blacklist_by: null,
      })
      .eq("id", driverId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to remove from blacklist", details: updateError },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Driver removed from blacklist",
        driver,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Blacklist API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
