import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET: Fetch comprehensive analytics data
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const daysBack = parseInt(searchParams.get("daysBack") || "30");
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    // Fetch all required data in parallel
    const [
      { data: drivers },
      { data: scanLogs },
      { data: incidents },
      { data: blacklistedDrivers },
    ] = await Promise.all([
      supabase.from("drivers").select("*"),
      supabase
        .from("scan_logs")
        .select("*")
        .gte("scanned_at", startDate.toISOString()),
      supabase
        .from("incidents")
        .select("*")
        .gte("reported_at", startDate.toISOString()),
      supabase
        .from("drivers")
        .select("*")
        .in("status", ["blacklisted", "suspended"]),
    ]);

    // Calculate analytics
    const analytics = {
      totalScans: scanLogs?.length || 0,
      totalDrivers: drivers?.length || 0,
      activeDrivers:
        drivers?.filter((d: any) => d.status === "active").length || 0,
      blacklistedDrivers: blacklistedDrivers?.length || 0,
      expiringPermits:
        drivers?.filter((d: any) => {
          if (!d.permit_expiry_date) return false;
          const expiryDate = new Date(d.permit_expiry_date);
          const daysUntilExpiry = Math.floor(
            (expiryDate.getTime() - new Date().getTime()) /
              (1000 * 60 * 60 * 24),
          );
          return daysUntilExpiry >= 0 && daysUntilExpiry <= 30;
        }).length || 0,
      expiredPermits:
        drivers?.filter((d: any) => {
          if (!d.permit_expiry_date) return false;
          const expiryDate = new Date(d.permit_expiry_date);
          return expiryDate < new Date();
        }).length || 0,
      totalIncidents: incidents?.length || 0,
      unresolvedIncidents:
        incidents?.filter((i: any) => !i.resolved).length || 0,
      highSeverityIncidents:
        incidents?.filter((i: any) => i.severity === "critical").length || 0,
      scansByEntry: {
        entering:
          scanLogs?.filter((s: any) => s.entry_exit === "entering").length || 0,
        leaving:
          scanLogs?.filter((s: any) => s.entry_exit === "leaving").length || 0,
        unknown:
          scanLogs?.filter((s: any) => s.entry_exit === "unknown").length || 0,
      },
      incidentsByType: incidents
        ? incidents.reduce((acc: any, incident: any) => {
            acc[incident.incident_type] =
              (acc[incident.incident_type] || 0) + 1;
            return acc;
          }, {})
        : {},
      incidentsBySeverity: incidents
        ? incidents.reduce((acc: any, incident: any) => {
            acc[incident.severity] = (acc[incident.severity] || 0) + 1;
            return acc;
          }, {})
        : {},
      topDriversByScan: getTopDrivers(scanLogs || [], 10),
      scansTrend: getScansTrend(scanLogs || [], daysBack),
    };

    return NextResponse.json({ analytics, period: daysBack });
  } catch (error) {
    console.error("[Analytics API] Unexpected error:", error);
    return NextResponse.json(
      { error: "Unexpected error occurred" },
      { status: 500 },
    );
  }
}

function getTopDrivers(scanLogs: any[], limit: number) {
  const driverMap: Record<string, { name: string; count: number }> = {};

  scanLogs.forEach((log: any) => {
    if (!driverMap[log.driver_id]) {
      driverMap[log.driver_id] = {
        name: log.driver_name,
        count: 0,
      };
    }
    driverMap[log.driver_id].count++;
  });

  return Object.entries(driverMap)
    .map(([id, data]) => ({
      driverId: id,
      driverName: data.name,
      scanCount: data.count,
    }))
    .sort((a, b) => b.scanCount - a.scanCount)
    .slice(0, limit);
}

function getScansTrend(scanLogs: any[], daysBack: number) {
  const trend: Record<string, number> = {};

  // Initialize all dates with 0
  for (let i = 0; i < daysBack; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    trend[dateStr] = 0;
  }

  // Count scans per date
  scanLogs.forEach((log: any) => {
    const dateStr = new Date(log.scanned_at).toISOString().split("T")[0];
    if (trend[dateStr] !== undefined) {
      trend[dateStr]++;
    }
  });

  // Convert to array sorted by date
  return Object.entries(trend)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
