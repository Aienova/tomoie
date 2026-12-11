export interface CalendarData {
  /** Per-weekday (English, lowercase) whitelist of "HH:MM" times actually open for booking — a
   * weekday missing from this object is fully closed that day. Key name mirrors the exact
   * spelling already used in calendar.json (kept as-is, like breadcumbTitle elsewhere). */
  dailyAvabaility: Record<string, string[]>;
  /** Already-booked slots, as "YYYY-MM-DDTHH:MM" strings. */
  bookingClientDateTime: string[];
  /** Fully closed calendar dates ("YYYY-MM-DD"), regardless of weekday availability. */
  specialClosingDay: string[];
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

const SLOT_START_HOUR = 8;
const SLOT_END_HOUR = 21;

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getWeekdayKey(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

/** Every bookable time of day, from 08:00 to 21:00 by 30-minute steps — the fixed grid the UI
 * always shows, independent of which slots are actually open or already booked. */
export function getAllDaySlots(): string[] {
  const slots: string[] = [];
  for (let hour = SLOT_START_HOUR; hour <= SLOT_END_HOUR; hour++) {
    for (const minute of [0, 30]) {
      if (hour === SLOT_END_HOUR && minute > 0) continue;
      slots.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
    }
  }
  return slots;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Easter Sunday for a given year (anonymous Gregorian algorithm) — used to derive the movable French public holidays. */
function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** French public holidays for a given year, as a Set of "YYYY-MM-DD" date keys. */
export function getFrenchPublicHolidays(year: number): Set<string> {
  const easter = getEasterSunday(year);
  const holidays = [
    new Date(year, 0, 1), // Jour de l'an
    addDays(easter, 1), // Lundi de Pâques
    new Date(year, 4, 1), // Fête du Travail
    new Date(year, 4, 8), // Victoire 1945
    addDays(easter, 39), // Ascension
    addDays(easter, 50), // Lundi de Pentecôte
    new Date(year, 6, 14), // Fête nationale
    new Date(year, 7, 15), // Assomption
    new Date(year, 10, 1), // Toussaint
    new Date(year, 10, 11), // Armistice
    new Date(year, 11, 25) // Noël
  ];
  return new Set(holidays.map(toDateKey));
}

/** True when this date can't be booked at all — in the past, a public holiday, a special closure,
 * no weekly availability configured for that weekday, or every one of that weekday's slots is
 * already booked on this specific date. */
export function isDayBlocked(date: Date, data: CalendarData, today: Date = new Date()): boolean {
  const dateKey = toDateKey(date);
  const todayKey = toDateKey(today);
  if (dateKey < todayKey) return true;
  if (data.specialClosingDay.includes(dateKey)) return true;
  if (getFrenchPublicHolidays(date.getFullYear()).has(dateKey)) return true;

  const whitelist = data.dailyAvabaility[getWeekdayKey(date)] ?? [];
  if (whitelist.length === 0) return true;

  return whitelist.every((time) => data.bookingClientDateTime.includes(`${dateKey}T${time}`));
}

/** True when this exact date+time slot can be booked: it must be one of the weekday's whitelisted
 * times, not already booked, and (for today) not already in the past. */
export function isSlotAvailable(date: Date, time: string, data: CalendarData, now: Date = new Date()): boolean {
  const dateKey = toDateKey(date);
  const whitelist = data.dailyAvabaility[getWeekdayKey(date)] ?? [];
  if (!whitelist.includes(time)) return false;
  if (data.bookingClientDateTime.includes(`${dateKey}T${time}`)) return false;

  if (dateKey === toDateKey(now)) {
    const [hour, minute] = time.split(":").map(Number);
    const slotDate = new Date(date);
    slotDate.setHours(hour, minute, 0, 0);
    if (slotDate.getTime() <= now.getTime()) return false;
  }

  return true;
}

/** Builds a calendar month grid: one entry per cell, with leading blanks (null) so the 1st lands
 * under the right weekday column. Weeks start on Monday, matching the French convention. */
export function getMonthGrid(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = (firstDay.getDay() + 6) % 7; // getDay(): 0=Sunday..6=Saturday, shifted to Monday-first.

  const cells: (Date | null)[] = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(new Date(year, month, day));
  return cells;
}
