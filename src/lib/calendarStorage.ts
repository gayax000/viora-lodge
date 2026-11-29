import {
  dbGetAllDaySettings,
  dbSaveDaySetting,
  dbBulkUpdateDaySettings,
  DaySettingRecord,
} from "./db";

export type DaySetting = DaySettingRecord;

export async function getAllDaySettings(): Promise<DaySetting[]> {
  return await dbGetAllDaySettings();
}

export async function getDaySetting(roomId: string, date: string): Promise<DaySetting | null> {
  const all = await dbGetAllDaySettings();
  return all.find((s) => s.roomId === roomId && s.date === date) || null;
}

export async function saveDaySetting(setting: DaySetting): Promise<DaySetting> {
  return await dbSaveDaySetting(setting);
}

export async function bulkUpdateDaySettings(
  roomId: string,
  startDate: string,
  endDate: string,
  updates: { isClosed?: boolean; customPrice?: number; minStay?: number; note?: string }
): Promise<void> {
  await dbBulkUpdateDaySettings(roomId, startDate, endDate, updates);
}
