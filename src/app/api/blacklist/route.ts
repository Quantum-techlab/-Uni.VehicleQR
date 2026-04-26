import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET: List all blacklisted/suspended drivers with vehicle information
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const filterStatus = searchParams.get("status") || "blacklisted"; // 'blacklisted', 'suspended', 'all'

    let query = supabase
      .from("drivers")
      .select(
        "id, full_name, phone_number, email, vehicle_registration_number, vehicle_type, vehicle_model, vehicle_color, status, blacklist_reason, blacklist_date, blacklist_by",
      )
      .order("blacklist_date", { ascending: false });

    if (filterStatus !== "all") {
      query = query.eq("status", filterStatus);
    } else {
      query = query.in("status", ["blacklisted", "suspended"]);
    }

    const { data: drivers, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch blacklisted drivers", details: error },
        { status: 500 },
      );
    }

    // Enhance driver data with vehicle information
    const enhancedDrivers =
      drivers?.map((driver: any) => ({
        ...driver,
        vehicle: {
          registration_number: driver.vehicle_registration_number,
          type: driver.vehicle_type,
          model: driver.vehicle_model,
          color: driver.vehicle_color,
        },
      })) || [];

    return NextResponse.json({ drivers: enhancedDrivers });
  } catch (error) {
    console.error("[Blacklist API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// POST: Add driver to blacklist or suspend
export async function POST(req: NextRequest) {
  try {
    const { driverId, action, reason, adminEmail } = await req.json();

    if (!driverId || !action || !reason || !adminEmail) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: driverId, action, reason, adminEmail",
        },
        { status: 400 },
      );
    }

    if (!["blacklist", "suspend"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be 'blacklist' or 'suspend'" },
        { status: 400 },
      );
    }

    // Update driver status
    const status = action === "blacklist" ? "blacklisted" : "suspended";
    const { data: driver, error: updateError } = await supabase
      .from("drivers")
      .update({
        status,
        is_blacklisted: action === "blacklist",
        blacklist_reason: reason,
        blacklist_date: new Date().toISOString(),
        blacklist_by: adminEmail,
      })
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
        message: `Driver ${action}ed successfully`,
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
