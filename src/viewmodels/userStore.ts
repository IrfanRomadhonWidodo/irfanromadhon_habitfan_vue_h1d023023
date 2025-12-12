import { defineStore } from 'pinia';
import { storageService } from '@/services/storageService';

export const useUserStore = defineStore('user', {
    state: () => ({
        name: 'User',
        isDarkMode: true, // Default to deep green (dark)
        isInitialized: false
    }),

    actions: {
        async init() {
            if (this.isInitialized) return;
            const profile = await storageService.loadUserProfile();
            if (profile) {
                this.name = profile.name;
                this.isDarkMode = profile.isDarkMode;
            }
            this.applyTheme();
            this.isInitialized = true;
        },

        async updateName(newName: string) {
            this.name = newName;
            await this.saveProfile();
        },

        async toggleTheme() {
            this.isDarkMode = !this.isDarkMode;
            this.applyTheme();
            await this.saveProfile();
        },

        async saveProfile() {
            await storageService.saveUserProfile({
                name: this.name,
                isDarkMode: this.isDarkMode
            });
        },

        applyTheme() {
            document.body.classList.toggle('light-theme', !this.isDarkMode);
        }
    }
});
