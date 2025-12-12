import { Preferences } from '@capacitor/preferences';
import type { Habit } from '@/models/Habit';

const HABITS_STORAGE_KEY = 'habits_data';

/**
 * Storage Service
 * Handles all local storage operations using Capacitor Preferences
 * Provides offline-first data persistence
 */
export const storageService = {
    /**
     * Save all habits to local storage
     * @param habits - Array of habits to persist
     */
    async saveHabits(habits: Habit[]): Promise<void> {
        try {
            await Preferences.set({
                key: HABITS_STORAGE_KEY,
                value: JSON.stringify(habits)
            });
        } catch (error) {
            console.error('Error saving habits:', error);
            throw error;
        }
    },

    /**
     * Load all habits from local storage
     * @returns Array of habits or empty array if none exist
     */
    async loadHabits(): Promise<Habit[]> {
        try {
            const { value } = await Preferences.get({ key: HABITS_STORAGE_KEY });
            if (value) {
                return JSON.parse(value) as Habit[];
            }
            return [];
        } catch (error) {
            console.error('Error loading habits:', error);
            return [];
        }
    },

    /**
     * Clear all habits from storage
     */
    async clearHabits(): Promise<void> {
        try {
            await Preferences.remove({ key: HABITS_STORAGE_KEY });
        } catch (error) {
            console.error('Error clearing habits:', error);
            throw error;
        }
    },

    /**
     * Save user profile settings
     */
    async saveUserProfile(profile: { name: string; isDarkMode: boolean }): Promise<void> {
        try {
            await Preferences.set({
                key: 'user_profile',
                value: JSON.stringify(profile)
            });
        } catch (error) {
            console.error('Error saving user profile:', error);
        }
    },

    /**
     * Load user profile settings
     */
    async loadUserProfile(): Promise<{ name: string; isDarkMode: boolean } | null> {
        try {
            const { value } = await Preferences.get({ key: 'user_profile' });
            if (value) {
                return JSON.parse(value);
            }
            return null;
        } catch (error) {
            console.error('Error loading user profile:', error);
            return null;
        }
    }
};
