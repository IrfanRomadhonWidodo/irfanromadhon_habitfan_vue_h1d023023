<template>
  <div class="emoji-picker">
    <p class="picker-label">Pilih ikon:</p>
    <div class="emoji-grid">
      <button
        v-for="emoji in emojis"
        :key="emoji"
        class="emoji-btn"
        :class="{ selected: modelValue === emoji }"
        @click="selectEmoji(emoji)"
        type="button"
      >
        {{ emoji }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

// Curated list of habit-related emojis
const emojis = [
  // Health & Fitness
  '💪', '🏃', '🧘', '🚴', '🏋️', '⚽', '🎾', '🏊',
  // Wellness
  '💧', '😴', '🧠', '❤️', '🌅', '🌙', '☀️', '🌿',
  // Productivity
  '📚', '✍️', '💻', '📝', '🎯', '⏰', '📅', '✅',
  // Creative
  '🎨', '🎵', '📷', '🎮', '🎬', '🎸', '✏️', '🖌️',
  // Food & Drinks
  '🥗', '🍎', '🥤', '☕', '🍵', '🥦', '🍳', '🥛',
  // Social & Personal
  '👨‍👩‍👧', '🤝', '📞', '💬', '🙏', '😊', '🎉', '⭐'
];

const selectEmoji = (emoji: string) => {
  emit('update:modelValue', emoji);
};
</script>

<style scoped>
.emoji-picker {
  padding: 16px 0;
}

.picker-label {
  color: #D9D9D9;
  font-size: 0.9rem;
  margin: 0 0 12px 0;
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 8px;
}

.emoji-btn {
  background: #142d3d;
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 12px;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.emoji-btn:hover {
  background: #1a3a4f;
  transform: scale(1.1);
}

.emoji-btn.selected {
  border-color: #3C6382;
  background: #1a3a4f;
  box-shadow: 0 0 12px rgba(60, 99, 130, 0.5);
}

@media (max-width: 480px) {
  .emoji-grid {
    grid-template-columns: repeat(6, 1fr);
  }
  
  .emoji-btn {
    padding: 10px;
    font-size: 1.3rem;
  }
}
</style>
