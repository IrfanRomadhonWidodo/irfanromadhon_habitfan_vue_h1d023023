/**
 * Streak Utilities
 * Helper functions for calculating habit streaks
 */

/**
 * Calculate the current streak for a habit
 * Counts consecutive days from today backwards where the habit was completed
 * 
 * @param completedDates - Array of ISO date strings when habit was completed
 * @returns Number of consecutive days (streak count)
 */
export function calculateStreak(completedDates: string[]): number {
    if (!completedDates || completedDates.length === 0) {
        return 0;
    }

    // Sort dates in descending order (most recent first)
    const sortedDates = [...completedDates].sort((a, b) =>
        new Date(b).getTime() - new Date(a).getTime()
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = 0;
    let currentDate = new Date(today);

    // Check if today or yesterday was completed to start the streak
    const todayISO = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayISO = yesterday.toISOString().split('T')[0];

    // If today is not completed, check if yesterday was (allow 1 day grace)
    if (!sortedDates.includes(todayISO)) {
        if (!sortedDates.includes(yesterdayISO)) {
            return 0; // Streak broken
        }
        currentDate = yesterday;
    }

    // Count consecutive days backwards
    while (true) {
        const currentISO = currentDate.toISOString().split('T')[0];

        if (sortedDates.includes(currentISO)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
}

/**
 * Get streak status with emoji
 * @param streak - Current streak count
 * @returns Formatted streak string with fire emoji
 */
export function getStreakDisplay(streak: number): string {
    if (streak === 0) {
        return '0 days';
    }
    if (streak === 1) {
        return '1 day 🔥';
    }
    return `${streak} days 🔥`;
}

/**
 * Check if the habit was completed today
 * @param completedDates - Array of ISO date strings
 * @returns Boolean indicating if completed today
 */
export function isCompletedToday(completedDates: string[]): boolean {
    const today = new Date().toISOString().split('T')[0];
    return completedDates.includes(today);
}
