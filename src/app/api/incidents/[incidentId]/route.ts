import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// PUT: Update incident status
export async function PUT(
  req: NextRequest,
  { params }: { params: { incidentId: string } },
) {
  try {
    const { incidentId } = params;
    const { resolved, resolutionNotes, resolvedBy } = await req.json();

    if (resolved === undefined || !resolvedBy) {
      return NextResponse.json(
        { error: "Missing required fields: resolved, resolvedBy" },
        { status: 400 },
      );
    }

    const updateData: any = {
      resolved,
    };

    if (resolved) {
      updateData.resolution_notes = resolutionNotes || null;
      updateData.resolved_by = resolvedBy;
      updateData.resolved_at = new Date().toISOString();
    }

    const { data: incident, error } = await supabase
      .from("incidents")
      .update(updateData)
      .eq("id", incidentId)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Failed to update incident", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: resolved ? "Incident marked as resolved" : "Incident reopened",
        incident,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Incidents API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

// DELETE: Delete an incident report
export async function DELETE(
  req: NextRequest,
  { params }: { params: { incidentId: string } },
) {
  try {
    const { incidentId } = params;

    const { error } = await supabase
      .from("incidents")
      .delete()
      .eq("id", incidentId);

    if (error) {
      return NextResponse.json(
        { error: "Failed to delete incident", details: error },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Incident deleted successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("[Incidents API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}
