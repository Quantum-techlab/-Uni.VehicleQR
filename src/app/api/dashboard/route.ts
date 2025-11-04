import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    // Get total drivers count
    const { count: totalDrivers } = await supabase
      .from('drivers')
      .select('*', { count: 'exact', head: true });

    // Get total scans count
    const { count: totalScans } = await supabase
      .from('scan_logs')
      .select('*', { count: 'exact', head: true });

    // Get recent drivers
    const { data: recentDrivers } = await supabase
      .from('drivers')
      .select('*')
      .order('registration_date', { ascending: false })
      .limit(5);

    return NextResponse.json({ 
      totalDrivers: totalDrivers || 0, 
      totalScans: totalScans || 0, 
      recentDrivers: recentDrivers || [] 
    });
  } catch (error: any) {
    console.error('[Dashboard API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
