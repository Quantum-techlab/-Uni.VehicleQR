import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET: Get scans for a specific officer or all scans
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const officerId = searchParams.get("officerId");
    const fromDate = searchParams.get("fromDate");
    const toDate = searchParams.get("toDate");
    const limit = parseInt(searchParams.get("limit") || "100");

    let query = supabase
      .from("scan_logs")
      .select("*")
      .order("scanned_at", { ascending: false })
      .limit(limit);

    if (officerId) {
      query = query.eq("officer_id", officerId);
    }

    if (fromDate) {
      query = query.gte("scanned_at", fromDate);
    }

    if (toDate) {
      query = query.lte("scanned_at", toDate);
    }

    const { data: scans, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch scans", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json({ scans });
  } catch (error) {
    console.error("[Officer Scans API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
