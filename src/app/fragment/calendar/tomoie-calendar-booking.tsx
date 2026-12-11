"use client";

import { useMemo, useState } from "react";
import calendarDataJson from "@/app/data/calendar.json";
import { useLanguage } from "@/app/language-system";
import {
  getAllDaySlots,
  getMonthGrid,
  isDayBlocked,
  isSlotAvailable,
  toDateKey,
  type CalendarData
} from "@/app/calendar-system";
import { getLocalizedText, type FragmentProps, type LocalizedText, type PageStructureEntry } from "@/app/router";

export interface TomoieCalendarBookingData extends PageStructureEntry {
  title: LocalizedText;
  selectDayHint: LocalizedText;
  disabledHint: LocalizedText;
  selectedLabel: LocalizedText;
}

interface TomoieCalendarBookingProps extends FragmentProps<TomoieCalendarBookingData> {
  /** False while the visitor hasn't asked for a video call — the calendar is shown but inert. */
  enabled?: boolean;
  /** Called with "YYYY-MM-DDTHH:MM" when a slot is picked, or null when the selection is cleared. */
  onSelectSlot?: (value: string | null) => void;
}

const calendarData = calendarDataJson as CalendarData;
const ALL_SLOTS = getAllDaySlots();

/**
 * Renders the TomoieCalendarBooking component: a month/year calendar on the left and a fixed
 * grid of half-hour slots (08:00-21:00) on the right, both driven by calendar.json — weekly
 * availability, existing bookings, special closures, and French public holidays are all resolved
 * through calendar-system.ts. The whole widget stays visible but disabled until `enabled` is true
 * (the parent contact form only sets it once the visitor asks for a video call).
 */
export default function TomoieCalendarBooking({ data, enabled = true, onSelectSlot }: TomoieCalendarBookingProps) {
  const { language } = useLanguage();
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const grid = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        value: index,
        label: new Intl.DateTimeFormat(language, { month: "long" }).format(new Date(2024, index, 1))
      })),
    [language]
  );

  const weekdayLabels = useMemo(() => {
    // 2024-01-01 is a Monday — a stable reference to read localized short weekday names from, in Monday-first order.
    const formatter = new Intl.DateTimeFormat(language, { weekday: "short" });
    return Array.from({ length: 7 }, (_, index) => formatter.format(new Date(2024, 0, 1 + index)));
  }, [language]);

  const yearOptions = [today.getFullYear(), today.getFullYear() + 1, today.getFullYear() + 2];

  const changeMonth = (delta: number) => {
    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setViewYear(nextYear);
    setViewMonth(nextMonth);
  };

  const selectDay = (date: Date) => {
    if (!enabled || isDayBlocked(date, calendarData, today)) return;
    setSelectedDate(date);
    setSelectedTime(null);
    onSelectSlot?.(null);
  };

  const selectTime = (time: string) => {
    if (!enabled || !selectedDate || !isSlotAvailable(selectedDate, time, calendarData, today)) return;
    setSelectedTime(time);
    onSelectSlot?.(`${toDateKey(selectedDate)}T${time}`);
  };

  return (
    <div className={`tomoie-calendar-booking${enabled ? "" : " is-disabled"}`}>
      <p className="tomoie-calendar-booking-title">{getLocalizedText(data.title, language)}</p>

      {!enabled ? <p className="tomoie-calendar-booking-hint">{getLocalizedText(data.disabledHint, language)}</p> : null}

      <div className="tomoie-calendar-booking-body">
        <div className="tomoie-calendar-booking-calendar">
          <div className="tomoie-calendar-booking-nav">
            <button type="button" onClick={() => changeMonth(-1)} disabled={!enabled} aria-label="Previous month">
              <i className="fa fa-chevron-left" aria-hidden="true" />
            </button>
            <select value={viewMonth} disabled={!enabled} onChange={(event) => setViewMonth(Number(event.target.value))}>
              {monthOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select value={viewYear} disabled={!enabled} onChange={(event) => setViewYear(Number(event.target.value))}>
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => changeMonth(1)} disabled={!enabled} aria-label="Next month">
              <i className="fa fa-chevron-right" aria-hidden="true" />
            </button>
          </div>

          <div className="tomoie-calendar-booking-weekdays">
            {weekdayLabels.map((label, index) => (
              <span key={`${label}-${index}`}>{label}</span>
            ))}
          </div>

          <div className="tomoie-calendar-booking-days">
            {grid.map((date, index) => {
              if (!date) return <span key={`blank-${index}`} aria-hidden="true" />;
              const dateKey = toDateKey(date);
              const blocked = !enabled || isDayBlocked(date, calendarData, today);
              const isSelected = selectedDate ? toDateKey(selectedDate) === dateKey : false;
              return (
                <button
                  type="button"
                  key={dateKey}
                  className={`tomoie-calendar-booking-day${isSelected ? " is-selected" : ""}`}
                  disabled={blocked}
                  onClick={() => selectDay(date)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        <div className="tomoie-calendar-booking-slots">
          {!selectedDate ? (
            <p className="tomoie-calendar-booking-hint">{getLocalizedText(data.selectDayHint, language)}</p>
          ) : (
            <div className="tomoie-calendar-booking-slots-grid">
              {ALL_SLOTS.map((time) => {
                const available = enabled && isSlotAvailable(selectedDate, time, calendarData, today);
                return (
                  <button
                    type="button"
                    key={time}
                    className={`tomoie-calendar-booking-slot${time === selectedTime ? " is-selected" : ""}`}
                    disabled={!available}
                    onClick={() => selectTime(time)}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {selectedDate && selectedTime ? (
        <p className="tomoie-calendar-booking-selected">
          {getLocalizedText(data.selectedLabel, language)}{" "}
          {new Intl.DateTimeFormat(language, { dateStyle: "long" }).format(selectedDate)} — {selectedTime}
        </p>
      ) : null}
    </div>
  );
}
