import fs from "fs";
import path from "path";

export interface DaySetting {
  roomId: string; // "1" | "2"
  date: string; // "YYYY-MM-DD"
  isClosed: boolean;
  customPrice?: number;
  minStay?: number;
  note?: string;
}

const dataDir = path.join(process.cwd(), "data");
const filePath = path.join(dataDir, "calendar-settings.json");

function ensureFileExists() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    // Initial empty settings map
    fs.writeFileSync(filePath, JSON.stringify([], null, 2), "utf-8");
  }
}

export function getAllDaySettings(): DaySetting[] {
  ensureFileExists();
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as DaySetting[];
  } catch (err) {
    console.error("Error reading calendar settings:", err);
    return [];
  }
}

export function getDaySetting(roomId: string, date: string): DaySetting | null {
  const all = getAllDaySettings();
  return all.find((s) => s.roomId === roomId && s.date === date) || null;
}

export function saveDaySetting(setting: DaySetting): DaySetting {
  ensureFileExists();
  const all = getAllDaySettings();
  const index = all.findIndex((s) => s.roomId === setting.roomId && s.date === setting.date);

  if (index >= 0) {
    all[index] = { ...all[index], ...setting };
  } else {
    all.push(setting);
  }

  fs.writeFileSync(filePath, JSON.stringify(all, null, 2), "utf-8");
  return setting;
}

export function bulkUpdateDaySettings(
  roomId: string,
  startDate: string,
  endDate: string,
  updates: { isClosed?: boolean; customPrice?: number; minStay?: number; note?: string }
): void {
  ensureFileExists();
  const all = getAllDaySettings();

  const start = new Date(startDate);
  const end = new Date(endDate);
  const targetRoomIds = roomId === "all" ? ["1", "2"] : [roomId];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split("T")[0];

    for (const rId of targetRoomIds) {
      const idx = all.findIndex((s) => s.roomId === rId && s.date === dateStr);
      if (idx >= 0) {
        if (updates.isClosed !== undefined) all[idx].isClosed = updates.isClosed;
        if (updates.customPrice !== undefined) all[idx].customPrice = updates.customPrice;
        if (updates.minStay !== undefined) all[idx].minStay = updates.minStay;
        if (updates.note !== undefined) all[idx].note = updates.note;
      } else {
        all.push({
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

  fs.writeFileSync(filePath, JSON.stringify(all, null, 2), "utf-8");
}
