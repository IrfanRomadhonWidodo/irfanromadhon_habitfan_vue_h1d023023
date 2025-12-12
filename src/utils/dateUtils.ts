/**
 * Date Utilities
 * Helper functions for date manipulation
 */

/**
 * Get today's date as ISO string (YYYY-MM-DD)
 */
export function getTodayISO(): string {
    return new Date().toISOString().split('T')[0];
}

/**
 * Get an array of the last N days as ISO date strings
 * @param days - Number of days to get (default: 7)
 * @returns Array of ISO date strings, most recent first
 */
export function getLastNDays(days: number = 7): string[] {
    const dates: string[] = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dates.push(date.toISOString().split('T')[0]);
    }

    return dates;
}

/**
 * Format a date for display (e.g., "Mon", "Tue")
 * @param isoDate - ISO date string
 * @returns Short day name
 */
export function formatDayShort(isoDate: string): string {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Format a date for display (e.g., "Dec 11")
 * @param isoDate - ISO date string
 * @returns Formatted date string
 */
export function formatDateDisplay(isoDate: string): string {
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Check if two ISO date strings represent the same day
 */
export function isSameDay(date1: string, date2: string): boolean {
    return date1 === date2;
}

/**
 * Get yesterday's date as ISO string
 */
export function getYesterdayISO(): string {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
}
