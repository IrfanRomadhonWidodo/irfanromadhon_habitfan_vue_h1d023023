<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>HabitFan</ion-title>
        <ion-buttons slot="end">
          <ion-button router-link="/tabs/stats">
            <ion-icon slot="icon-only" :icon="statsChartOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">HabitFan</ion-title>
        </ion-toolbar>
      </ion-header>

      <!-- Today's Date -->
      <div class="date-header">
        <p class="today-label">Hari Ini</p>
        <h2 class="today-date">{{ formattedDate }}</h2>
      </div>

      <!-- Loading State -->
      <div v-if="habitStore.isLoading" class="loading-container">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Memuat kebiasaan...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="habitStore.habits.length === 0" class="empty-state">
        <div class="empty-icon">🎯</div>
        <h3>Belum ada kebiasaan</h3>
        <p>Mulai bangun kebiasaan baik hari ini!</p>
        <ion-button router-link="/add-habit" expand="block">
          <ion-icon slot="start" :icon="addOutline"></ion-icon>
          Tambah Kebiasaan Baru
        </ion-button>
      </div>

      <!-- Habits List -->
      <div v-else class="habits-list">
        <div class="stats-summary">
          <div class="stat-item">
            <span class="stat-value">{{ habitStore.totalHabits }}</span>
            <span class="stat-label">Kebiasaan</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ completedToday }}</span>
            <span class="stat-label">Selesai Hari Ini</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ habitStore.getBestStreak() }}</span>
            <span class="stat-label">Rekor Terbaik</span>
          </div>
        </div>

        <HabitCard
          v-for="habit in habitStore.sortedHabits"
          :key="habit.id"
          :habit="habit"
          @edit="handleEdit"
          @delete="handleDelete"
        />
      </div>

      <!-- FAB -->
      <ion-fab slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button router-link="/add-habit">
          <ion-icon :icon="addOutline"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <!-- Delete Confirmation Alert -->
      <ion-alert
        :is-open="showDeleteAlert"
        header="Hapus Kebiasaan"
        message="Apakah Anda yakin ingin menghapus kebiasaan ini? Tindakan ini tidak dapat dibatalkan."
        :buttons="alertButtons"
        @didDismiss="showDeleteAlert = false"
      ></ion-alert>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonButton,
  IonButtons,
  IonSpinner,
  IonAlert
} from '@ionic/vue';
import { addOutline, statsChartOutline } from 'ionicons/icons';
import HabitCard from '@/components/HabitCard.vue';
import { useHabitStore } from '@/viewmodels/habitStore';
import { formatDateDisplay, getTodayISO } from '@/utils/dateUtils';

const router = useRouter();
const habitStore = useHabitStore();

const showDeleteAlert = ref(false);
const habitToDelete = ref<string | null>(null);

const formattedDate = computed(() => {
  const today = new Date();
  return today.toLocaleDateString('id-ID', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });
});

const completedToday = computed(() => {
  const today = getTodayISO();
  return habitStore.habits.filter(h => 
    h.completedDates.includes(today)
  ).length;
});

const alertButtons = [
  {
    text: 'Batal',
    role: 'cancel',
  },
  {
    text: 'Hapus',
    role: 'destructive',
    handler: () => {
      if (habitToDelete.value) {
        habitStore.deleteHabit(habitToDelete.value);
      }
    },
  },
];

const handleEdit = (id: string) => {
  router.push(`/edit-habit/${id}`);
};

const handleDelete = (id: string) => {
  habitToDelete.value = id;
  showDeleteAlert.value = true;
};

onMounted(async () => {
  await habitStore.init();
});
</script>

<style scoped>
ion-toolbar {
  --background: var(--app-header-gradient);
  --color: var(--app-text-primary);
}

ion-content {
  --background: var(--app-bg-gradient);
}

.date-header {
  text-align: center;
  margin-bottom: 24px;
  padding: 24px 16px;
  background: rgba(46, 125, 50, 0.2);
  border-radius: 24px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(102, 187, 106, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.today-label {
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  margin: 0 0 8px 0;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-weight: 500;
}

.today-date {
  color: var(--app-text-primary);
  font-size: 1.8rem;
  font-weight: 700;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0,0,0,0.3);
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 50vh;
  color: var(--app-text-secondary);
}

.loading-container ion-spinner {
  margin-bottom: 16px;
  --color: var(--ion-color-primary);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 24px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 24px;
  filter: drop-shadow(0 0 10px rgba(46, 125, 50, 0.4));
}

.empty-state h3 {
  color: var(--app-text-primary);
  font-size: 1.5rem;
  margin: 0 0 12px 0;
  font-weight: 600;
}

.empty-state p {
  color: var(--app-text-secondary);
  margin: 0 0 32px 0;
  line-height: 1.5;
}

.empty-state ion-button {
  --background: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --border-radius: 16px;
  --box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}

.stats-summary {
  display: flex;
  justify-content: space-around;
  background: rgba(46, 125, 50, 0.1);
  border-radius: 20px;
  padding: 20px 16px;
  margin-bottom: 24px;
  border: 1px solid rgba(102, 187, 106, 0.15);
  backdrop-filter: blur(8px);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--ion-color-primary);
  text-shadow: 0 0 10px rgba(46, 125, 50, 0.3);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--app-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 4px;
}

.habits-list {
  padding-bottom: 80px;
}

/* FAB is handled globally but specific override if needed */
ion-fab-button {
  --background: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --color: #ffffff;
  --box-shadow: 0 4px 16px rgba(46, 125, 50, 0.4);
}
</style>
