<template>
  <ion-card class="habit-card" :class="{ 'completed': isCompleted }">
    <ion-card-content>
      <div class="habit-main">
        <div class="habit-icon">{{ habit.icon }}</div>
        <div class="habit-info">
          <h2 class="habit-name">{{ habit.name }}</h2>
          <div class="habit-meta">
            <p class="habit-streak">
              <ion-icon :icon="flameOutline" v-if="streak > 0"></ion-icon>
              {{ streakText }}
            </p>
            <p class="habit-time" v-if="habit.reminderTime">
              <ion-icon :icon="timeOutline"></ion-icon>
              {{ formatTime(habit.reminderTime) }}
            </p>
          </div>
        </div>
        <div class="habit-actions">
          <ion-checkbox
            :checked="isCompleted"
            @ionChange="onToggle"
            class="habit-checkbox"
          ></ion-checkbox>
        </div>
      </div>
      <div class="habit-footer">
        <ion-button fill="clear" size="small" @click="onEdit">
          <ion-icon slot="icon-only" :icon="createOutline"></ion-icon>
        </ion-button>
        <ion-button fill="clear" size="small" color="danger" @click="onDelete">
          <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
        </ion-button>
      </div>
    </ion-card-content>
  </ion-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { 
  IonCard, 
  IonCardContent, 
  IonCheckbox, 
  IonButton, 
  IonIcon 
} from '@ionic/vue';
import { flameOutline, createOutline, trashOutline, timeOutline } from 'ionicons/icons';
import type { Habit } from '@/models/Habit';
import { useHabitStore } from '@/viewmodels/habitStore';
import { getStreakDisplay } from '@/utils/streakUtils';

const props = defineProps<{
  habit: Habit;
}>();

const emit = defineEmits<{
  (e: 'edit', id: string): void;
  (e: 'delete', id: string): void;
}>();

const habitStore = useHabitStore();

const isCompleted = computed(() => {
  return habitStore.isCompletedOnDate(props.habit.id);
});

const streak = computed(() => {
  return habitStore.getStreak(props.habit.id);
});

const streakText = computed(() => {
  return getStreakDisplay(streak.value);
});

const onToggle = () => {
  habitStore.toggleCheck(props.habit.id);
};

const onEdit = () => {
  emit('edit', props.habit.id);
};

const onDelete = () => {
  emit('delete', props.habit.id);
};

const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};
</script>

<style scoped>
.habit-card {
  --background: rgba(46, 125, 50, 0.15);
  border-radius: 16px;
  margin: 12px 0;
  transition: all 0.3s ease;
  border: 1px solid rgba(102, 187, 106, 0.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(5px);
}

.habit-card.completed {
  --background: rgba(46, 125, 50, 0.25);
  border-color: var(--ion-color-secondary);
  box-shadow: 0 0 15px rgba(102, 187, 106, 0.2);
}

.habit-main {
  display: flex;
  align-items: center;
  gap: 16px;
}

.habit-icon {
  font-size: 2.5rem;
  min-width: 50px;
  text-align: center;
}

.habit-info {
  flex: 1;
}

.habit-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--app-text-primary);
  margin: 0 0 4px 0;
}

.habit-streak {
  font-size: 0.85rem;
  color: var(--app-text-secondary);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.habit-streak ion-icon {
  color: var(--ion-color-warning);
}

.habit-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
}

.habit-time {
  font-size: 0.8rem;
  color: var(--ion-color-secondary);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.habit-time ion-icon {
  font-size: 0.9rem;
}

.habit-actions {
  display: flex;
  align-items: center;
}

.habit-checkbox {
  --size: 28px;
  --checkbox-background: rgba(0,0,0,0.2);
  --checkbox-background-checked: var(--ion-color-secondary);
  --border-color: var(--ion-color-secondary);
  --border-color-checked: var(--ion-color-secondary);
  --checkmark-color: #000000;
  --border-radius: 8px;
}

.habit-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px solid rgba(102, 187, 106, 0.1);
}

.habit-footer ion-button {
  --color: var(--app-text-secondary);
}

.habit-footer ion-button:hover {
  --color: var(--app-text-primary);
}
</style>
