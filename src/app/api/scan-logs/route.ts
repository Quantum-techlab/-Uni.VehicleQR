import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // Get all scan logs ordered by most recent first
    const { data, error } = await supabase
      .from('scan_logs')
      .select('*')
      .order('scanned_at', { ascending: false });

    if (error) {
      console.error('[Scan Logs API] Error fetching logs:', error);
      return NextResponse.json(
        { error: 'Failed to fetch scan logs' },
        { status: 500 }
      );
    }

    return NextResponse.json(data || []);
  } catch (err) {
    console.error('[Scan Logs API] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
