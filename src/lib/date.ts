import {
  format,
  formatDistanceToNow,
  isAfter,
  addHours,
  addDays,
  differenceInHours,
  differenceInDays,
  isValid,
  parseISO,
} from "date-fns";

export type ComplaintPriorityLevel = "low" | "medium" | "high" | "critical";

const SLA_HOURS_BY_PRIORITY: Record<ComplaintPriorityLevel, number> = {
  critical: 24, // 1 day
  high: 48,     // 2 days
  medium: 72,   // 3 days
  low: 168,     // 7 days
};

function parseDateInput(input: Date | string | number): Date {
  if (input instanceof Date) return input;
  if (typeof input === "string") return parseISO(input);
  return new Date(input);
}

/**
 * Format a date into a human readable string.
 * e.g. "Oct 24, 2026"
 */
export function formatDate(input: Date | string | number, pattern = "MMM d, yyyy"): string {
  const date = parseDateInput(input);
  if (!isValid(date)) return "Invalid date";
  return format(date, pattern);
}

/**
 * Format a date with time.
 * e.g. "Oct 24, 2026, 04:30 PM"
 */
export function formatDateTime(input: Date | string | number): string {
  const date = parseDateInput(input);
  if (!isValid(date)) return "Invalid date";
  return format(date, "MMM d, yyyy, hh:mm a");
}

/**
 * Format relative time distance from now.
 * e.g. "2 hours ago", "in 3 days"
 */
export function formatRelativeTime(input: Date | string | number): string {
  const date = parseDateInput(input);
  if (!isValid(date)) return "Invalid date";
  return formatDistanceToNow(date, { addSuffix: true });
}

/**
 * Computes estimated SLA deadline based on priority.
 */
export function calculateSlaDeadline(
  createdAt: Date | string | number,
  priority: ComplaintPriorityLevel
): Date {
  const created = parseDateInput(createdAt);
  const hours = SLA_HOURS_BY_PRIORITY[priority] ?? 72;
  return addHours(created, hours);
}

/**
 * Checks if an SLA deadline has been breached.
 */
export function isSlaOverdue(
  createdAt: Date | string | number,
  priority: ComplaintPriorityLevel,
  resolvedAt?: Date | string | number | null
): boolean {
  if (resolvedAt) {
    const resolved = parseDateInput(resolvedAt);
    const deadline = calculateSlaDeadline(createdAt, priority);
    return isAfter(resolved, deadline);
  }
  const deadline = calculateSlaDeadline(createdAt, priority);
  return isAfter(new Date(), deadline);
}

export const isSlaBreached = isSlaOverdue;

/**
 * Returns hours remaining until SLA breach (or negative if overdue).
 */
export function getRemainingSlaHours(
  createdAt: Date | string | number,
  priority: ComplaintPriorityLevel
): number {
  const deadline = calculateSlaDeadline(createdAt, priority);
  return differenceInHours(deadline, new Date());
}
