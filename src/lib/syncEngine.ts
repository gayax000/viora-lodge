import { dbGetSyncedChannels, dbSaveSyncedChannel, dbGetAllBookings, dbSaveBooking, BookingRecord } from "./db";

function parseIcalDate(rawDate: string): string {
  // Handles 20261115 or 20261115T120000Z
  const cleaned = rawDate.replace(/[^0-9]/g, "");
  if (cleaned.length >= 8) {
    const year = cleaned.substring(0, 4);
    const month = cleaned.substring(4, 6);
    const day = cleaned.substring(6, 8);
    return `${year}-${month}-${day}`;
  }
  return "";
}

const roomNames: Record<string, string> = {
  "1": "Quadruple Family Suite",
  "2": "Deluxe Triple Room with Balcony",
};

export async function syncAllChannels(): Promise<{
  success: boolean;
  channelsSynced: number;
  newReservationsImported: number;
  errors: string[];
}> {
  const channels = await dbGetSyncedChannels();
  if (channels.length === 0) {
    return {
      success: true,
      channelsSynced: 0,
      newReservationsImported: 0,
      errors: [],
    };
  }

  const existingBookings = await dbGetAllBookings();
  let totalImported = 0;
  const errors: string[] = [];

  for (const channel of channels) {
    try {
      const response = await fetch(channel.icalUrl, {
        headers: {
          "User-Agent": "Viora-Lodge-Channel-Manager/2.0 (Nuwara Eliya)",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from ${channel.channelName}`);
      }

      const icsText = await response.text();
      const eventBlocks = icsText.split("BEGIN:VEVENT");
      let channelImported = 0;

      for (let i = 1; i < eventBlocks.length; i++) {
        const block = eventBlocks[i].split("END:VEVENT")[0];
        const startMatch = block.match(/DTSTART(?:;[^:]+)?:([0-9TZ]+)/);
        const endMatch = block.match(/DTEND(?:;[^:]+)?:([0-9TZ]+)/);
        const summaryMatch = block.match(/SUMMARY:(.+)/);
        const uidMatch = block.match(/UID:(.+)/);

        if (startMatch && endMatch) {
          const checkIn = parseIcalDate(startMatch[1]);
          const checkOut = parseIcalDate(endMatch[1]);
          const summary = summaryMatch ? summaryMatch[1].trim().replace(/\r|\n/g, "") : "Reserved";
          const uid = uidMatch
            ? uidMatch[1].trim().replace(/\r|\n/g, "").substring(0, 32)
            : `OTA-${channel.channelName.substring(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

          if (checkIn && checkOut) {
            const exists = existingBookings.some((b) => b.id === uid);
            if (!exists) {
              const newBooking: BookingRecord = {
                id: uid,
                guestName: summary.includes("Reserved") ? `${channel.channelName} Guest` : summary,
                email: "guest@channel-sync.com",
                phone: `Synced via ${channel.channelName}`,
                roomId: channel.roomId,
                roomName: roomNames[channel.roomId] || `Room ${channel.roomId}`,
                checkIn,
                checkOut,
                totalPrice: 0,
                status: "Confirmed",
                source: `${channel.channelName} (iCal)`,
                createdAt: new Date().toISOString(),
              };

              await dbSaveBooking(newBooking);
              existingBookings.push(newBooking);
              channelImported++;
              totalImported++;
            }
          }
        }
      }

      // Update last synced timestamp on channel
      channel.lastSynced = new Date().toISOString();
      await dbSaveSyncedChannel(channel);
    } catch (err: any) {
      const errMsg = `Failed to sync ${channel.channelName} (Room ${channel.roomId}): ${err.message || err}`;
      console.error(errMsg);
      errors.push(errMsg);
    }
  }

  return {
    success: errors.length === 0,
    channelsSynced: channels.length,
    newReservationsImported: totalImported,
    errors,
  };
}
