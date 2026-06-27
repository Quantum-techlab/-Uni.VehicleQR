import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET driver info without logging (for pre-fetch before entry/exit selection)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const driverId = searchParams.get("id");
    const all = searchParams.get("all");

    // Fetch all active drivers for dropdown/selection
    if (all === "true") {
      const { data: drivers, error: driversError } = await supabase
        .from("drivers")
        .select("*")
        .eq("status", "active")
        .order("full_name", { ascending: true });

      if (driversError) {
        console.error("[Driver Lookup API] Error fetching all drivers:", driversError);
        return NextResponse.json(
          { error: "Failed to fetch drivers" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        drivers: drivers || [],
      });
    }

    // Fetch individual driver by ID
    if (!driverId) {
      return NextResponse.json(
        { error: "Driver ID is required" },
        { status: 400 }
      );
    }

    // Fetch driver details only - no logging
    const { data: driver, error: driverError } = await supabase
      .from("drivers")
      .select("*")
      .eq("id", driverId)
      .single();

    if (driverError || !driver) {
      return NextResponse.json(
        { error: "Driver not found", found: false },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      driver,
    });
  } catch (error: any) {
    console.error("[Driver Lookup API] Error:", error);
    return NextResponse.json(
      { error: "Failed to lookup driver" },
      { status: 500 }
    );
  }
}
