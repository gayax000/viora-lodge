/**
 * Unified Database Layer for Viora Lodge
 * 
 * - In Production (Vercel): Uses Serverless Postgres over HTTPS (e.g. Neon / Vercel Postgres)
 * - In Development (Local): Uses local JSON files in data/ directory
 * 
 * Zero external npm dependencies required! Works natively via fetch.
 */

import fs from "fs";
import path from "path";

// ─── Types ───
export interface BookingRecord {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  roomId: string;
  roomName: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  totalPrice: number;
  status: "Confirmed" | "Pending" | "Cancelled";
  source: "Direct Website" | "Airbnb (iCal)" | "Booking.com (iCal)" | string;
  createdAt: string;
}

export interface DaySettingRecord {
  roomId: string;
  date: string; // YYYY-MM-DD
  isClosed: boolean;
  customPrice?: number;
  minStay?: number;
  note?: string;
}

export interface ChannelRecord {
  id: string;
  roomId: string;
  channelName: string; // "Booking.com" | "Airbnb" | "VRBO"
  icalUrl: string;
  lastSynced?: string;
  createdAt: string;
}

// ─── Check Environment ───
const getDbUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL;
let tablesInitialized = false;

// Execute SQL via Neon / Vercel Postgres HTTPS Endpoint
async function runSql<T = any>(query: string, params: any[] = []): Promise<T[]> {
  const dbUrl = getDbUrl();
  if (!dbUrl) throw new Error("No database URL configured");

  try {
    const url = new URL(dbUrl);
    const host = url.hostname;
    const password = decodeURIComponent(url.password);

    const response = await fetch(`https://${host}/sql`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${password}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, params }),
      cache: "no-store",
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Database error HTTP ${response.status}: ${errText}`);
    }

    const data = await response.json();
    return (data.rows || []) as T[];
  } catch (error) {
    console.error("Neon SQL Query Error:", error);
    throw error;
  }
}

// Ensure database tables exist in Cloud DB
export async function initTables() {
  if (tablesInitialized || !getDbUrl()) return;

  try {
    await runSql(`
      CREATE TABLE IF NOT EXISTS bookings (
        id VARCHAR(50) PRIMARY KEY,
        guest_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(100),
        room_id VARCHAR(20) NOT NULL,
        room_name VARCHAR(255),
        check_in DATE NOT NULL,
        check_out DATE NOT NULL,
        total_price NUMERIC DEFAULT 0,
        status VARCHAR(50) DEFAULT 'Confirmed',
        source VARCHAR(100) DEFAULT 'Direct Website',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS calendar_settings (
        room_id VARCHAR(20) NOT NULL,
        date DATE NOT NULL,
        is_closed BOOLEAN DEFAULT FALSE,
        custom_price NUMERIC,
        min_stay INT,
        note TEXT,
        PRIMARY KEY (room_id, date)
      );

      CREATE TABLE IF NOT EXISTS synced_channels (
        id VARCHAR(50) PRIMARY KEY,
        room_id VARCHAR(20) NOT NULL,
        channel_name VARCHAR(100) NOT NULL,
        ical_url TEXT NOT NULL,
        last_synced TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    tablesInitialized = true;
  } catch (err) {
    console.warn("Could not auto-initialize tables:", err);
  }
}

// ─── Local JSON Fallback Helpers ───
const dataDir = path.join(process.cwd(), "data");

function ensureLocalFile(filename: string, defaultContent: any) {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const fPath = path.join(dataDir, filename);
  if (!fs.existsSync(fPath)) {
    fs.writeFileSync(fPath, JSON.stringify(defaultContent, null, 2), "utf-8");
  }
  return fPath;
}

function readLocalJson<T>(filename: string, defaultContent: T): T {
  const fPath = ensureLocalFile(filename, defaultContent);
  try {
    const raw = fs.readFileSync(fPath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return defaultContent;
  }
}

function writeLocalJson<T>(filename: string, data: T) {
  const fPath = ensureLocalFile(filename, data);
  fs.writeFileSync(fPath, JSON.stringify(data, null, 2), "utf-8");
}

// ═════════════════════════════════════════════
// BOOKINGS CRUD
// ═════════════════════════════════════════════

export async function dbGetAllBookings(): Promise<BookingRecord[]> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      const rows = await runSql<any>(`
        SELECT 
          id, 
          guest_name as "guestName", 
          email, 
          phone, 
          room_id as "roomId", 
          room_name as "roomName", 
          TO_CHAR(check_in, 'YYYY-MM-DD') as "checkIn", 
          TO_CHAR(check_out, 'YYYY-MM-DD') as "checkOut", 
          total_price::float as "totalPrice", 
          status, 
          source, 
          created_at as "createdAt"
        FROM bookings
        ORDER BY created_at DESC;
      `);
      return rows;
    } catch (err) {
      console.warn("Falling back to local bookings file due to DB read error:", err);
    }
  }

  // Local fallback
  return readLocalJson<BookingRecord[]>("bookings.json", []);
}

export async function dbSaveBooking(booking: BookingRecord): Promise<BookingRecord> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      await runSql(
        `
        INSERT INTO bookings (id, guest_name, email, phone, room_id, room_name, check_in, check_out, total_price, status, source, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        ON CONFLICT (id) DO UPDATE SET
          guest_name = EXCLUDED.guest_name,
          email = EXCLUDED.email,
          phone = EXCLUDED.phone,
          room_id = EXCLUDED.room_id,
          room_name = EXCLUDED.room_name,
          check_in = EXCLUDED.check_in,
          check_out = EXCLUDED.check_out,
          total_price = EXCLUDED.total_price,
          status = EXCLUDED.status,
          source = EXCLUDED.source;
      `,
        [
          booking.id,
          booking.guestName,
          booking.email,
          booking.phone,
          booking.roomId,
          booking.roomName,
          booking.checkIn,
          booking.checkOut,
          booking.totalPrice,
          booking.status,
          booking.source,
          booking.createdAt || new Date().toISOString(),
        ]
      );
      return booking;
    } catch (err) {
      console.warn("DB save booking error, using local fallback:", err);
    }
  }

  // Local fallback
  const all = readLocalJson<BookingRecord[]>("bookings.json", []);
  const idx = all.findIndex((b) => b.id === booking.id);
  if (idx >= 0) {
    all[idx] = booking;
  } else {
    all.unshift(booking);
  }
  writeLocalJson("bookings.json", all);
  return booking;
}

export async function dbUpdateBookingStatus(
  id: string,
  status: "Confirmed" | "Pending" | "Cancelled"
): Promise<boolean> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      await runSql(`UPDATE bookings SET status = $1 WHERE id = $2;`, [status, id]);
      return true;
    } catch (err) {
      console.warn("DB update status error, using local fallback:", err);
    }
  }

  // Local fallback
  const all = readLocalJson<BookingRecord[]>("bookings.json", []);
  const idx = all.findIndex((b) => b.id === id);
  if (idx === -1) return false;
  all[idx].status = status;
  writeLocalJson("bookings.json", all);
  return true;
}

// ═════════════════════════════════════════════
// CALENDAR SETTINGS CRUD
// ═════════════════════════════════════════════

export async function dbGetAllDaySettings(): Promise<DaySettingRecord[]> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      const rows = await runSql<any>(`
        SELECT 
          room_id as "roomId", 
          TO_CHAR(date, 'YYYY-MM-DD') as "date", 
          is_closed as "isClosed", 
          custom_price::float as "customPrice", 
          min_stay as "minStay", 
          note
        FROM calendar_settings;
      `);
      return rows;
    } catch (err) {
      console.warn("Falling back to local calendar settings due to DB error:", err);
    }
  }

  // Local fallback
  return readLocalJson<DaySettingRecord[]>("calendar-settings.json", []);
}

export async function dbSaveDaySetting(setting: DaySettingRecord): Promise<DaySettingRecord> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      await runSql(
        `
        INSERT INTO calendar_settings (room_id, date, is_closed, custom_price, min_stay, note)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (room_id, date) DO UPDATE SET
          is_closed = EXCLUDED.is_closed,
          custom_price = EXCLUDED.custom_price,
          min_stay = EXCLUDED.min_stay,
          note = EXCLUDED.note;
      `,
        [
          setting.roomId,
          setting.date,
          setting.isClosed,
          setting.customPrice ?? null,
          setting.minStay ?? null,
          setting.note ?? null,
        ]
      );
      return setting;
    } catch (err) {
      console.warn("DB save day setting error, using local fallback:", err);
    }
  }

  // Local fallback
  const all = readLocalJson<DaySettingRecord[]>("calendar-settings.json", []);
  const idx = all.findIndex((s) => s.roomId === setting.roomId && s.date === setting.date);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...setting };
  } else {
    all.push(setting);
  }
  writeLocalJson("calendar-settings.json", all);
  return setting;
}

export async function dbBulkUpdateDaySettings(
  roomId: string,
  startDate: string,
  endDate: string,
  updates: { isClosed?: boolean; customPrice?: number; minStay?: number; note?: string }
): Promise<void> {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const targetRoomIds = roomId === "all" ? ["1", "2"] : [roomId];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split("T")[0];
    for (const rId of targetRoomIds) {
      await dbSaveDaySetting({
        roomId: rId,
        date: dateStr,
        isClosed: updates.isClosed ?? false,
        customPrice: updates.customPrice,
        minStay: updates.minStay,
        note: updates.note,
      });
    }
  }
}

// ═════════════════════════════════════════════
// SYNCED CHANNELS CRUD (BOOKING.COM, AIRBNB)
// ═════════════════════════════════════════════

export async function dbGetSyncedChannels(): Promise<ChannelRecord[]> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      const rows = await runSql<any>(`
        SELECT 
          id, 
          room_id as "roomId", 
          channel_name as "channelName", 
          ical_url as "icalUrl", 
          last_synced as "lastSynced", 
          created_at as "createdAt"
        FROM synced_channels
        ORDER BY created_at ASC;
      `);
      return rows;
    } catch (err) {
      console.warn("Falling back to local channels due to DB error:", err);
    }
  }

  // Local fallback
  return readLocalJson<ChannelRecord[]>("synced-channels.json", []);
}

export async function dbSaveSyncedChannel(channel: ChannelRecord): Promise<ChannelRecord> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      await runSql(
        `
        INSERT INTO synced_channels (id, room_id, channel_name, ical_url, last_synced, created_at)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id) DO UPDATE SET
          room_id = EXCLUDED.room_id,
          channel_name = EXCLUDED.channel_name,
          ical_url = EXCLUDED.ical_url,
          last_synced = EXCLUDED.last_synced;
      `,
        [
          channel.id,
          channel.roomId,
          channel.channelName,
          channel.icalUrl,
          channel.lastSynced || null,
          channel.createdAt || new Date().toISOString(),
        ]
      );
      return channel;
    } catch (err) {
      console.warn("DB save channel error, using local fallback:", err);
    }
  }

  // Local fallback
  const all = readLocalJson<ChannelRecord[]>("synced-channels.json", []);
  const idx = all.findIndex((c) => c.id === channel.id);
  if (idx >= 0) {
    all[idx] = channel;
  } else {
    all.push(channel);
  }
  writeLocalJson("synced-channels.json", all);
  return channel;
}

export async function dbDeleteSyncedChannel(id: string): Promise<boolean> {
  const dbUrl = getDbUrl();
  if (dbUrl) {
    await initTables();
    try {
      await runSql(`DELETE FROM synced_channels WHERE id = $1;`, [id]);
      return true;
    } catch (err) {
      console.warn("DB delete channel error, using local fallback:", err);
    }
  }

  // Local fallback
  const all = readLocalJson<ChannelRecord[]>("synced-channels.json", []);
  const filtered = all.filter((c) => c.id !== id);
  writeLocalJson("synced-channels.json", filtered);
  return true;
}
