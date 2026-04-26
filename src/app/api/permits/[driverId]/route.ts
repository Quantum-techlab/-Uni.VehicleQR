import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET: Get permit info for a driver
export async function GET(
  req: NextRequest,
  { params }: { params: { driverId: string } },
) {
  try {
    const { driverId } = params;

    const { data: driver, error } = await supabase
      .from("drivers")
      .select(
        "id, full_name, permit_expiry_date, auto_renew, last_renewed_date",
      )
      .eq("id", driverId)
      .single();

    if (error || !driver) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    // Check if permit is expiring soon
    let status = "active";
    if (driver.permit_expiry_date) {
      const expiryDate = new Date(driver.permit_expiry_date);
      const daysUntilExpiry = Math.floor(
        (expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysUntilExpiry < 0) {
        status = "expired";
      } else if (daysUntilExpiry <= 30) {
        status = "expiring_soon";
      }
    } else {
      status = "no_expiry_set";
    }

    return NextResponse.json({
      permit: {
        ...driver,
        status,
      },
    });
  } catch (error) {
    console.error("[Permits API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// PUT: Update permit expiry date
export async function PUT(
  req: NextRequest,
  { params }: { params: { driverId: string } },
) {
  try {
    const { driverId } = params;
    const { permitExpiryDate, autoRenew, adminEmail } = await req.json();

    if (!permitExpiryDate || !adminEmail) {
      return NextResponse.json(
        { error: "Missing required fields: permitExpiryDate, adminEmail" },
        { status: 400 },
      );
    }

    const { data: driver, error } = await supabase
      .from("drivers")
      .update({
        permit_expiry_date: permitExpiryDate,
        auto_renew: autoRenew || false,
        last_renewed_date: new Date().toISOString(),
        renewal_reminder_sent: false,
      })
      .eq("id", driverId)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to update permit", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Permit updated successfully",
        driver,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Permits API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
