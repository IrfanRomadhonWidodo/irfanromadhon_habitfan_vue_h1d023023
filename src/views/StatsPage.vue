<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/tabs/home"></ion-back-button>
        </ion-buttons>
        <ion-title>Statistik</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <!-- Overall Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📊</div>
          <div class="stat-value">{{ habitStore.totalHabits }}</div>
          <div class="stat-label">Total Kebiasaan</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-value">{{ habitStore.getTotalCompletions() }}</div>
          <div class="stat-label">Diselesaikan</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-value">{{ habitStore.getBestStreak() }}</div>
          <div class="stat-label">Rekor Terbaik</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">📈</div>
          <div class="stat-value">{{ averageCompletion }}%</div>
          <div class="stat-label">Rata-rata</div>
        </div>
      </div>

      <!-- Overall Weekly Progress -->
      <div class="section">
        <h3 class="section-title">Performa Keseluruhan</h3>
        <p class="section-subtitle">Persentase penyelesaian semua kebiasaan (7 hari)</p>
        <WeeklyChart
          :dates="overallStats.dates"
          :values="overallStats.completionRate"
          label="Tingkat Penyelesaian"
          :is-percentage="true"
        />
      </div>

      <!-- Individual Habit Stats -->
      <div class="section" v-if="habitStore.habits.length > 0">
        <h3 class="section-title">Detail Kebiasaan</h3>
        
        <!-- Habit Selector -->
        <ion-item class="habit-selector">
          <ion-label>Pilih Kebiasaan</ion-label>
          <ion-select v-model="selectedHabitId" interface="popover">
            <ion-select-option
              v-for="habit in habitStore.habits"
              :key="habit.id"
              :value="habit.id"
            >
              {{ habit.icon }} {{ habit.name }}
            </ion-select-option>
          </ion-select>
        </ion-item>

        <!-- Selected Habit Stats -->
        <div v-if="selectedHabit" class="habit-stats">
          <div class="habit-info-card">
            <div class="habit-header">
              <span class="habit-icon">{{ selectedHabit.icon }}</span>
              <div>
                <h4>{{ selectedHabit.name }}</h4>
                <p>Dibuat {{ formatCreatedDate }}</p>
              </div>
            </div>
            <div class="habit-metrics">
              <div class="metric">
                <span class="metric-value">{{ selectedHabitStreak }}</span>
                <span class="metric-label">Rekor Saat Ini</span>
              </div>
              <div class="metric">
                <span class="metric-value">{{ selectedHabit.completedDates.length }}</span>
                <span class="metric-label">Total Check-in</span>
              </div>
            </div>
          </div>

          <p class="chart-label">Riwayat Check-in</p>
          <WeeklyChart
            :dates="selectedHabitStats.dates"
            :values="selectedHabitStats.completed.map((c: boolean) => c ? 1 : 0)"
            label="Selesai"
            :is-percentage="false"
          />
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <div class="empty-icon">📊</div>
        <h3>Belum ada data</h3>
        <p>Mulai lacak kebiasaan untuk melihat statistik Anda!</p>
        <ion-button router-link="/add-habit">
          Tambah Kebiasaan Baru
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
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
  IonSelect,
  IonSelectOption,
  IonButton
} from '@ionic/vue';
import WeeklyChart from '@/components/WeeklyChart.vue';
import { useHabitStore } from '@/viewmodels/habitStore';
import { formatDateDisplay } from '@/utils/dateUtils';

const habitStore = useHabitStore();
const selectedHabitId = ref<string | null>(null);

const overallStats = computed(() => {
  return habitStore.getOverallWeeklyStats();
});

const selectedHabit = computed(() => {
  if (!selectedHabitId.value) return null;
  return habitStore.getHabitById(selectedHabitId.value);
});

const selectedHabitStats = computed(() => {
  if (!selectedHabitId.value) {
    return { dates: [], completed: [] };
  }
  return habitStore.getWeeklyStats(selectedHabitId.value);
});

const selectedHabitStreak = computed(() => {
  if (!selectedHabitId.value) return 0;
  return habitStore.getStreak(selectedHabitId.value);
});

const formatCreatedDate = computed(() => {
  if (!selectedHabit.value) return '';
  return formatDateDisplay(selectedHabit.value.createdAt);
});

const averageCompletion = computed(() => {
  const rates = overallStats.value.completionRate;
  if (rates.length === 0) return 0;
  const sum = rates.reduce((a, b) => a + b, 0);
  return Math.round(sum / rates.length);
});

// Auto-select first habit when data loads
watch(() => habitStore.habits, (habits) => {
  if (habits.length > 0 && !selectedHabitId.value) {
    selectedHabitId.value = habits[0].id;
  }
}, { immediate: true });

onMounted(async () => {
  await habitStore.init();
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 32px;
}

.stat-card {
  background: rgba(46, 125, 50, 0.15);
  border-radius: 20px;
  padding: 24px 16px;
  text-align: center;
  border: 1px solid rgba(102, 187, 106, 0.1);
  backdrop-filter: blur(5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease;
}

.stat-card:active {
  transform: scale(0.98);
}

.stat-icon {
  font-size: 2rem;
  margin-bottom: 12px;
  filter: drop-shadow(0 0 8px rgba(46, 125, 50, 0.3));
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--ion-color-primary);
  text-shadow: 0 0 10px rgba(46, 125, 50, 0.2);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--app-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 8px;
}

.section {
  margin-bottom: 40px;
}

.section-title {
  color: var(--app-text-primary);
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.section-subtitle {
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  margin: 0 0 20px 0;
}

.habit-selector {
  --background: rgba(46, 125, 50, 0.1);
  --border-color: rgba(102, 187, 106, 0.3);
  --color: var(--app-text-primary);
  border-radius: 12px;
  margin-bottom: 24px;
  border: 1px solid rgba(102, 187, 106, 0.1);
}

.habit-selector ion-label {
  color: var(--app-text-secondary) !important;
}

.habit-selector ion-select {
  color: var(--app-text-primary);
}

.habit-stats {
  margin-top: 16px;
}

.habit-info-card {
  background: var(--app-header-gradient);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 24px rgba(46, 125, 50, 0.2);
  position: relative;
  overflow: hidden;
}

.habit-info-card::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 100px;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.05));
  pointer-events: none;
}

.habit-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.habit-icon {
  font-size: 3rem;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
}

.habit-header h4 {
  color: #ffffff;
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.habit-header p {
  color: #E8F5E9;
  font-size: 0.9rem;
  margin: 0;
  opacity: 0.9;
}

.habit-metrics {
  display: flex;
  justify-content: space-around;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}

.metric {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.metric-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 0 10px rgba(0,0,0,0.2);
}

.metric-label {
  font-size: 0.75rem;
  color: #E8F5E9;
  text-transform: uppercase;
  margin-top: 4px;
  opacity: 0.8;
}

.chart-label {
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  margin: 0 0 12px 0;
  font-weight: 500;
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
  filter: drop-shadow(0 0 10px rgba(46, 125, 50, 0.3));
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
}

.empty-state ion-button {
  --background: var(--ion-color-primary);
  --background-hover: var(--ion-color-primary-shade);
  --box-shadow: 0 4px 12px rgba(46, 125, 50, 0.3);
}
</style>
