import { NextResponse } from "next/server";
import { syncAllChannels } from "@/lib/syncEngine";

// Vercel Cron handler - Runs periodically (e.g. every 30-60 mins)
export async function GET() {
  try {
    const result = await syncAllChannels();
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      ...result,
    });
  } catch (error: any) {
    console.error("Cron Sync Error:", error);
    return NextResponse.json(
      {
        timestamp: new Date().toISOString(),
        success: false,
        error: error.message || "Failed to execute cron sync",
      },
      { status: 500 }
    );
  }
}
