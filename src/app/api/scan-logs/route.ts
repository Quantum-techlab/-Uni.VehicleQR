import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const entryExit = searchParams.get("entryExit");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const search = searchParams.get("search");

    // Build query with filters
    let query = supabase
      .from("scan_logs")
      .select("*")
      .order("scanned_at", { ascending: false });

    // Filter by entry/exit status
    if (entryExit && entryExit !== "all") {
      query = query.eq("entry_exit", entryExit);
    }

    // Filter by date range
    if (dateFrom) {
      query = query.gte("scanned_at", new Date(dateFrom).toISOString());
    }
    if (dateTo) {
      // Add 1 day to include the end date fully
      const endDate = new Date(dateTo);
      endDate.setDate(endDate.getDate() + 1);
      query = query.lt("scanned_at", endDate.toISOString());
    }

    // Search by driver name or vehicle number
    if (search) {
      query = query.or(
        `driver_name.ilike.%${search}%,vehicle_registration_number.ilike.%${search}%`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error("[Scan Logs API] Error fetching logs:", error);
      return NextResponse.json(
        { error: "Failed to fetch scan logs" },
        { status: 500 }
      );
    }

    return NextResponse.json(data || []);
  } catch (err) {
    console.error("[Scan Logs API] Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
