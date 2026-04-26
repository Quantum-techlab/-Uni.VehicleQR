import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const {
      driverId,
      verifiedBy,
      entryExit,
      officerId,
      officerName,
      officerStation,
    } = await req.json();

    if (!driverId) {
      return NextResponse.json(
        { error: "Driver ID is required" },
        { status: 400 },
      );
    }

    // Fetch driver details
    const { data: driver, error: driverError } = await supabase
      .from("drivers")
      .select("*")
      .eq("id", driverId)
      .single();

    if (driverError || !driver) {
      return NextResponse.json(
        { error: "Driver not found", found: false },
        { status: 404 },
      );
    }

    // Check if driver is blacklisted or suspended
    if (driver.status === "blacklisted") {
      return NextResponse.json(
        {
          error: "Driver is blacklisted",
          driver,
          blacklistReason: driver.blacklist_reason,
        },
        { status: 403 },
      );
    }

    if (driver.status === "suspended") {
      return NextResponse.json(
        {
          error: "Driver is suspended",
          driver,
          suspensionReason: driver.blacklist_reason,
        },
        { status: 403 },
      );
    }

    // Check if permit has expired
    if (driver.permit_expiry_date) {
      const expiryDate = new Date(driver.permit_expiry_date);
      if (expiryDate < new Date()) {
        return NextResponse.json(
          {
            error: "Driver permit has expired",
            driver,
            expiredDate: driver.permit_expiry_date,
          },
          { status: 403 },
        );
      }
    }

    // Log the scan to scan_logs table with entry/exit status
    const { data: scanLog, error: logError } = await supabase
      .from("scan_logs")
      .insert([
        {
          driver_id: driver.id,
          driver_name: driver.full_name,
          vehicle_registration_number: driver.vehicle_registration_number,
          scanned_at: new Date().toISOString(),
          verified_by: verifiedBy || "Unknown",
          status: "Verified",
          entry_exit: entryExit || "unknown",
          officer_id: officerId || null,
          officer_name: officerName || null,
          officer_station: officerStation || null,
        },
      ])
      .select()
      .single();

    if (logError) {
      console.error("[Scan API] Failed to log scan:", logError);
      // Continue even if logging fails
    }

    return NextResponse.json({
      success: true,
      driver,
      scanLog,
    });
  } catch (error: any) {
    console.error("[Scan API] Error:", error);
    return NextResponse.json(
      { error: "Failed to process scan" },
      { status: 500 },
    );
  }
}
