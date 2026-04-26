import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET: Fetch incidents with optional filtering
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const driverId = searchParams.get("driverId");
    const incidentType = searchParams.get("type");
    const severity = searchParams.get("severity");
    const resolved = searchParams.get("resolved");

    let query = supabase
      .from("incidents")
      .select("*")
      .order("reported_at", { ascending: false });

    if (driverId) query = query.eq("driver_id", driverId);
    if (incidentType) query = query.eq("incident_type", incidentType);
    if (severity) query = query.eq("severity", severity);
    if (resolved !== null) query = query.eq("resolved", resolved === "true");

    const { data: incidents, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch incidents", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json({ incidents });
  } catch (error) {
    console.error("[Incidents API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// POST: Create a new incident report
export async function POST(req: NextRequest) {
  try {
    const {
      driverId,
      vehicleRegistrationNumber,
      incidentType,
      description,
      severity,
      reportedBy,
    } = await req.json();

    if (
      !driverId ||
      !vehicleRegistrationNumber ||
      !incidentType ||
      !description ||
      !severity ||
      !reportedBy
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: driverId, vehicleRegistrationNumber, incidentType, description, severity, reportedBy",
        },
        { status: 400 },
      );
    }

    const { data: incident, error } = await supabase
      .from("incidents")
      .insert([
        {
          driver_id: driverId,
          vehicle_registration_number: vehicleRegistrationNumber,
          incident_type: incidentType,
          description,
          severity,
          reported_by: reportedBy,
          reported_at: new Date().toISOString(),
          resolved: false,
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to create incident report", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Incident reported successfully",
        incident,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[Incidents API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
