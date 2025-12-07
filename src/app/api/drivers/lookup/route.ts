import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET driver info without logging (for pre-fetch before entry/exit selection)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const driverId = searchParams.get("id");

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
