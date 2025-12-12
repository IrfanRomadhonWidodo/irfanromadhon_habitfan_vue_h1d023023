/**
 * Habit Model Interface
 * Represents a single habit entity in the app
 */
export interface Habit {
  /** Unique identifier for the habit */
  id: string;
  /** Name/title of the habit */
  name: string;
  /** Emoji or icon representing the habit */
  icon: string;
  /** ISO date string when the habit was created */
  createdAt: string;
  /** Array of ISO date strings when the habit was completed */
  completedDates: string[];
  /** Optional reminder time in HH:mm format (24-hour) */
  reminderTime?: string;
}

/**
 * Creates a new Habit object with default values
 */
export function createHabit(name: string, icon: string, reminderTime?: string): Habit {
  return {
    id: generateId(),
    name,
    icon,
    createdAt: new Date().toISOString().split('T')[0],
    completedDates: [],
    reminderTime
  };
}

/**
 * Generates a unique ID for a habit
 */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

