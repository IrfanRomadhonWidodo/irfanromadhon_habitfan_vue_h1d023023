import { defineStore } from 'pinia';
import type { Habit } from '@/models/Habit';
import { createHabit } from '@/models/Habit';
import { storageService } from '@/services/storageService';
import { getTodayISO, getLastNDays } from '@/utils/dateUtils';
import { calculateStreak } from '@/utils/streakUtils';

/**
 * Habit Store (ViewModel)
 * MVVM ViewModel using Pinia for state management
 * Handles all habit-related business logic
 */
export const useHabitStore = defineStore('habits', {
    state: () => ({
        habits: [] as Habit[],
        isLoading: false,
        isInitialized: false
    }),

    getters: {
        /**
         * Get a habit by ID
         */
        getHabitById: (state) => (id: string): Habit | undefined => {
            return state.habits.find(habit => habit.id === id);
        },

        /**
         * Get all habits sorted by creation date (newest first)
         */
        sortedHabits: (state): Habit[] => {
            return [...state.habits].sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        },

        /**
         * Get total number of habits
         */
        totalHabits: (state): number => {
            return state.habits.length;
        }
    },

    actions: {
        /**
         * Initialize store by loading habits from storage
         */
        async init(): Promise<void> {
            if (this.isInitialized) return;

            this.isLoading = true;
            try {
                const habits = await storageService.loadHabits();
                this.habits = habits;
                this.isInitialized = true;
            } catch (error) {
                console.error('Failed to initialize habits:', error);
            } finally {
                this.isLoading = false;
            }
        },

        /**
         * Add a new habit
         * @param name - Habit name
         * @param icon - Emoji/icon for the habit
         * @param reminderTime - Optional reminder time in HH:mm format
         */
        async addHabit(name: string, icon: string, reminderTime?: string): Promise<Habit> {
            const habit = createHabit(name, icon, reminderTime);
            this.habits.push(habit);
            await this.saveToStorage();
            return habit;
        },

        /**
         * Update an existing habit
         * @param id - Habit ID
         * @param updates - Partial habit object with updates
         */
        async updateHabit(id: string, updates: Partial<Pick<Habit, 'name' | 'icon' | 'reminderTime'>>): Promise<void> {
            const index = this.habits.findIndex(h => h.id === id);
            if (index !== -1) {
                this.habits[index] = { ...this.habits[index], ...updates };
                await this.saveToStorage();
            }
        },

        /**
         * Delete a habit
         * @param id - Habit ID to delete
         */
        async deleteHabit(id: string): Promise<void> {
            const index = this.habits.findIndex(h => h.id === id);
            if (index !== -1) {
                this.habits.splice(index, 1);
                await this.saveToStorage();
            }
        },

        /**
         * Toggle completion status for a specific date
         * @param habitId - Habit ID
         * @param date - ISO date string (defaults to today)
         */
        async toggleCheck(habitId: string, date?: string): Promise<void> {
            const targetDate = date || getTodayISO();
            const habit = this.habits.find(h => h.id === habitId);

            if (habit) {
                const dateIndex = habit.completedDates.indexOf(targetDate);
                if (dateIndex === -1) {
                    // Add date (mark as completed)
                    habit.completedDates.push(targetDate);
                } else {
                    // Remove date (mark as incomplete)
                    habit.completedDates.splice(dateIndex, 1);
                }
                await this.saveToStorage();
            }
        },

        /**
         * Check if a habit is completed for a specific date
         * @param habitId - Habit ID
         * @param date - ISO date string (defaults to today)
         */
        isCompletedOnDate(habitId: string, date?: string): boolean {
            const targetDate = date || getTodayISO();
            const habit = this.habits.find(h => h.id === habitId);
            return habit ? habit.completedDates.includes(targetDate) : false;
        },

        /**
         * Get weekly stats for a habit (last 7 days)
         * @param habitId - Habit ID
         * @returns Object with dates and completion status
         */
        getWeeklyStats(habitId: string): { dates: string[]; completed: boolean[] } {
            const habit = this.habits.find(h => h.id === habitId);
            const last7Days = getLastNDays(7).reverse(); // Oldest first for chart

            if (!habit) {
                return { dates: last7Days, completed: last7Days.map(() => false) };
            }

            const completed = last7Days.map(date =>
                habit.completedDates.includes(date)
            );

            return { dates: last7Days, completed };
        },

        /**
         * Get overall weekly stats for all habits
         */
        getOverallWeeklyStats(): { dates: string[]; completionRate: number[] } {
            const last7Days = getLastNDays(7).reverse();

            if (this.habits.length === 0) {
                return { dates: last7Days, completionRate: last7Days.map(() => 0) };
            }

            const completionRate = last7Days.map(date => {
                const completedCount = this.habits.filter(h =>
                    h.completedDates.includes(date)
                ).length;
                return Math.round((completedCount / this.habits.length) * 100);
            });

            return { dates: last7Days, completionRate };
        },

        /**
         * Calculate streak for a specific habit
         * @param habitId - Habit ID
         * @returns Number of consecutive days
         */
        getStreak(habitId: string): number {
            const habit = this.habits.find(h => h.id === habitId);
            return habit ? calculateStreak(habit.completedDates) : 0;
        },

        /**
         * Get the best streak among all habits
         */
        getBestStreak(): number {
            if (this.habits.length === 0) return 0;
            return Math.max(...this.habits.map(h => calculateStreak(h.completedDates)));
        },

        /**
         * Get total completions across all habits
         */
        getTotalCompletions(): number {
            return this.habits.reduce((sum, h) => sum + h.completedDates.length, 0);
        },

        /**
         * Save current state to storage
         */
        async saveToStorage(): Promise<void> {
            await storageService.saveHabits(this.habits);
        }
    }
});
