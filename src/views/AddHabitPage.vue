<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ isEditMode ? 'Edit Kebiasaan' : 'Kebiasaan Baru' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="form-container">
        <!-- Preview Card -->
        <div class="preview-card">
          <div class="preview-icon">{{ selectedIcon || '❓' }}</div>
          <h3 class="preview-name">{{ habitName || 'Kebiasaan Anda' }}</h3>
          <p class="preview-time" v-if="reminderTime">
            <ion-icon :icon="timeOutline"></ion-icon>
            {{ formatTime(reminderTime) }}
          </p>
        </div>

        <!-- Habit Name Input -->
        <ion-item class="custom-input" lines="none">
          <ion-label position="stacked">Nama Kebiasaan</ion-label>
          <ion-input
            v-model="habitName"
            placeholder="misal: Olahraga Pagi"
            :maxlength="50"
            :counter="true"
          ></ion-input>
        </ion-item>

        <!-- Reminder Time Input -->
        <ion-item class="custom-input">
          <ion-label position="stacked">Waktu Pengingat Harian</ion-label>
          <ion-datetime-button datetime="reminder-time"></ion-datetime-button>
          <ion-modal :keep-contents-mounted="true">
            <ion-datetime
              id="reminder-time"
              presentation="time"
              hour-cycle="h23"
              :value="reminderTime || undefined"
              @ionChange="onTimeChange"
              :prefer-wheel="true"
            >
              <span slot="title">Pilih Waktu Pengingat</span>
            </ion-datetime>
          </ion-modal>
        </ion-item>
        
        <!-- Clear Time Button -->
        <ion-button 
          v-if="reminderTime" 
          fill="clear" 
          size="small" 
          color="medium"
          @click="clearTime"
          class="clear-time-btn"
        >
          <ion-icon slot="start" :icon="closeCircleOutline"></ion-icon>
          Hapus waktu pengingat
        </ion-button>

        <!-- Emoji Picker -->
        <EmojiPicker v-model="selectedIcon" />

        <!-- Action Buttons -->
        <div class="action-buttons">
          <ion-button expand="block" @click="saveHabit" :disabled="!isValid">
            <ion-icon slot="start" :icon="checkmarkOutline"></ion-icon>
            {{ isEditMode ? 'Simpan Perubahan' : 'Buat Kebiasaan' }}
          </ion-button>
          
          <ion-button expand="block" fill="outline" router-link="/tabs/home">
            Batal
          </ion-button>
        </div>
      </div>

      <!-- Toast for feedback -->
      <ion-toast
        :is-open="showToast"
        :message="toastMessage"
        :duration="2000"
        position="bottom"
        @didDismiss="showToast = false"
      ></ion-toast>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonIcon,
  IonToast,
  IonDatetime,
  IonDatetimeButton,
  IonModal
} from '@ionic/vue';
import { checkmarkOutline, timeOutline, closeCircleOutline } from 'ionicons/icons';
import EmojiPicker from '@/components/EmojiPicker.vue';
import { useHabitStore } from '@/viewmodels/habitStore';

const route = useRoute();
const router = useRouter();
const habitStore = useHabitStore();

const habitName = ref('');
const selectedIcon = ref('💪');
const reminderTime = ref<string | null>(null);
const showToast = ref(false);
const toastMessage = ref('');

const isEditMode = computed(() => !!route.params.id);
const habitId = computed(() => route.params.id as string);

const isValid = computed(() => {
  return habitName.value.trim().length >= 2 && selectedIcon.value;
});

const onTimeChange = (event: CustomEvent) => {
  const value = event.detail.value;
  if (value) {
    // Extract HH:mm from the ISO string or time string
    const time = value.includes('T') ? value.split('T')[1].substring(0, 5) : value.substring(0, 5);
    reminderTime.value = time;
  }
};

const clearTime = () => {
  reminderTime.value = null;
};

const formatTime = (time: string): string => {
  return time; // Time is stored as HH:mm, just display it directly in 24h format
};

const saveHabit = async () => {
  if (!isValid.value) return;

  try {
    if (isEditMode.value) {
      await habitStore.updateHabit(habitId.value, {
        name: habitName.value.trim(),
        icon: selectedIcon.value,
        reminderTime: reminderTime.value || undefined
      });
      toastMessage.value = 'Kebiasaan berhasil diperbarui!';
    } else {
      await habitStore.addHabit(
        habitName.value.trim(), 
        selectedIcon.value,
        reminderTime.value || undefined
      );
      toastMessage.value = 'Kebiasaan berhasil dibuat!';
    }

    showToast.value = true;
    
    // Navigate back to home
    router.push('/tabs/home');
  } catch (error) {
    console.error('Error saving habit:', error);
    toastMessage.value = 'Gagal menyimpan kebiasaan. Silakan coba lagi.';
    showToast.value = true;
  }
};

onMounted(async () => {
  await habitStore.init();
  
  if (isEditMode.value) {
    const habit = habitStore.getHabitById(habitId.value);
    if (habit) {
      habitName.value = habit.name;
      selectedIcon.value = habit.icon;
      reminderTime.value = habit.reminderTime || null;
    } else {
      // Habit not found, redirect to home
      router.push('/tabs/home');
    }
  }
});
</script>

<style scoped>
ion-toolbar {
  --background: var(--app-header-gradient);
  --color: var(--app-text-primary);
}

ion-back-button {
  --color: var(--app-text-primary);
}

ion-content {
  --background: var(--app-bg-gradient);
}

.form-container {
  max-width: 500px;
  margin: 0 auto;
}

.preview-card {
  background: var(--app-header-gradient);
  border-radius: 20px;
  padding: 32px;
  text-align: center;
  margin-bottom: 24px;
  box-shadow: 0 10px 30px rgba(46, 125, 50, 0.3);
  position: relative;
  overflow: hidden;
}

.preview-card::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%);
  pointer-events: none;
}

.preview-icon {
  font-size: 4rem;
  margin-bottom: 12px;
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2));
}

.preview-name {
  color: #ffffff;
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
}

.preview-time {
  color: #E8F5E9;
  font-size: 0.9rem;
  margin: 8px 0 0 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  opacity: 0.9;
}

.custom-input {
  --background: rgba(46, 125, 50, 0.1);
  --border-color: rgba(102, 187, 106, 0.3);
  --color: var(--app-text-primary);
  --placeholder-color: var(--ion-color-step-400);
  --padding-start: 16px;
  --padding-end: 16px;
  --padding-top: 8px;
  --padding-bottom: 8px;
  --min-height: auto;
  border-radius: 12px;
  margin-bottom: 16px;
  border: 1px solid rgba(102, 187, 106, 0.1);
}

.custom-input ion-label {
  color: var(--app-text-secondary) !important;
  font-size: 0.9rem;
}

.custom-input ion-input {
  --color: var(--app-text-primary);
  font-size: 1.1rem;
}

.custom-input ion-datetime-button {
  --color: var(--app-text-primary);
  margin-top: 12px;
  margin-bottom: 8px;
}

.clear-time-btn {
  margin-bottom: 8px;
  --color: var(--ion-color-medium);
}

ion-datetime {
  --background: #1e3323;
  --background-rgb: 30, 51, 35;
  --ion-color-primary: var(--ion-color-primary);
  border-radius: 16px;
}

ion-modal {
  --ion-background-color: var(--ion-color-step-50);
}

.action-buttons {
  margin-top: 32px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-buttons ion-button {
  --border-radius: 12px;
  height: 50px;
  font-weight: 600;
}

.action-buttons ion-button:first-child {
  --background: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --box-shadow: 0 8px 16px rgba(46, 125, 50, 0.3);
}

.action-buttons ion-button:last-child {
  --color: var(--app-text-secondary);
  --border-color: var(--ion-color-medium);
}

ion-toast {
  --background: var(--ion-color-secondary);
  --color: #000000;
}
</style>
