import {
  addMinutes,
  setHours,
  setMinutes,
  areIntervalsOverlapping,
  startOfDay,
  getDay,
  format,
} from "date-fns";

export interface TimeSlot {
  startTime: Date;
  endTime: Date;
}

export interface AvailabilityWindow {
  dayOfWeek: number;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
}

export interface ExistingAppointment {
  startTime: Date;
  endTime: Date;
  bufferMins: number;
}

/**
 * Parse an "HH:mm" string into hours and minutes.
 */
function parseTime(time: string): { hours: number; minutes: number } {
  const [hours, minutes] = time.split(":").map(Number);
  return { hours, minutes };
}

/**
 * Generate all possible appointment slots for a given date,
 * based on the staff member's availability and existing appointments.
 */
export function generateSlots(
  date: Date,
  availability: AvailabilityWindow[],
  existingAppointments: ExistingAppointment[],
  durationMin: number = 30,
  bufferMin: number = 15
): TimeSlot[] {
  const dayOfWeek = getDay(date);
  const dayAvailability = availability.filter(
    (a) => a.dayOfWeek === dayOfWeek
  );

  if (dayAvailability.length === 0) return [];

  const slots: TimeSlot[] = [];

  for (const window of dayAvailability) {
    const start = parseTime(window.startTime);
    const end = parseTime(window.endTime);

    let windowStart = setMinutes(setHours(date, start.hours), start.minutes);
    const windowEnd = setMinutes(setHours(date, end.hours), end.minutes);

    while (addMinutes(windowStart, durationMin) <= windowEnd) {
      const slotEnd = addMinutes(windowStart, durationMin);
      const slot: TimeSlot = { startTime: windowStart, endTime: slotEnd };

      if (!hasConflict(slot, existingAppointments, bufferMin)) {
        slots.push(slot);
      }

      windowStart = addMinutes(windowStart, durationMin);
    }
  }

  return slots;
}

/**
 * Check if a proposed slot conflicts with any existing appointment,
 * accounting for buffer time.
 */
export function hasConflict(
  proposed: TimeSlot,
  existing: ExistingAppointment[],
  bufferMin: number = 15
): boolean {
  for (const appt of existing) {
    const bufferedStart = addMinutes(appt.startTime, -bufferMin);
    const bufferedEnd = addMinutes(appt.endTime, bufferMin);

    if (
      areIntervalsOverlapping(
        { start: proposed.startTime, end: proposed.endTime },
        { start: bufferedStart, end: bufferedEnd }
      )
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Get available dates for the next N days for a staff member.
 */
export function getAvailableDates(
  availability: AvailabilityWindow[],
  daysAhead: number = 30
): Date[] {
  const dates: Date[] = [];
  const today = startOfDay(new Date());

  for (let i = 1; i <= daysAhead; i++) {
    const date = addMinutes(today, i * 24 * 60);
    const dayOfWeek = getDay(date);
    if (availability.some((a) => a.dayOfWeek === dayOfWeek)) {
      dates.push(date);
    }
  }

  return dates;
}

/**
 * Format a time slot for display.
 */
export function formatSlot(slot: TimeSlot): string {
  return `${format(slot.startTime, "h:mm a")} - ${format(slot.endTime, "h:mm a")}`;
}
