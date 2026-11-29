import { NextResponse } from "next/server";
import { dbGetSyncedChannels, dbSaveSyncedChannel, dbDeleteSyncedChannel } from "@/lib/db";
import { syncAllChannels } from "@/lib/syncEngine";

// GET /api/channels - List all connected OTA channels
export async function GET() {
  try {
    const channels = await dbGetSyncedChannels();
    return NextResponse.json({ success: true, channels });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to load channels" }, { status: 500 });
  }
}

// POST /api/channels - Trigger sync for all channels, or add new channel
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));

    // If request has action: "sync_all"
    if (body.action === "sync_all") {
      const result = await syncAllChannels();
      return NextResponse.json(result);
    }

    // Add or update a channel
    const { id, roomId, channelName, icalUrl } = body;
    if (!roomId || !icalUrl) {
      return NextResponse.json({ success: false, error: "Room and iCal URL are required" }, { status: 400 });
    }

    const channelId = id || `chan_${roomId}_${(channelName || "ota").toLowerCase().replace(/[^a-z]/g, "")}_${Date.now()}`;
    const saved = await dbSaveSyncedChannel({
      id: channelId,
      roomId: String(roomId),
      channelName: channelName || "Booking.com",
      icalUrl,
      lastSynced: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });

    // Run immediate sync on the newly added channel
    await syncAllChannels();

    return NextResponse.json({ success: true, channel: saved, message: "Channel saved and synced!" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to save channel" }, { status: 500 });
  }
}

// DELETE /api/channels - Disconnect a channel
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Channel ID required" }, { status: 400 });
    }
    await dbDeleteSyncedChannel(id);
    return NextResponse.json({ success: true, message: "Channel disconnected" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to delete channel" }, { status: 500 });
  }
}
