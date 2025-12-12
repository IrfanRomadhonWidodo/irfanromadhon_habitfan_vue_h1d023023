<template>
  <div class="chart-container">
    <Bar :data="chartData" :options="chartOptions" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale
} from 'chart.js';
import { formatDayShort } from '@/utils/dateUtils';

// Register Chart.js components
ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const props = defineProps<{
  dates: string[];
  values: number[];
  label?: string;
  isPercentage?: boolean;
}>();

const chartData = computed(() => ({
  labels: props.dates.map(d => formatDayShort(d)),
  datasets: [
    {
      label: props.label || 'Kemajuan',
      data: props.values,
      backgroundColor: 'rgba(46, 125, 50, 0.8)',
      borderColor: '#2E7D32',
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false,
    }
  ]
}));

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      backgroundColor: '#1E3323',
      titleColor: '#ffffff',
      bodyColor: '#E8F5E9',
      borderColor: '#2E7D32',
      borderWidth: 1,
      cornerRadius: 8,
      callbacks: {
        label: (context: any) => {
          const value = context.parsed.y || 0;
          return props.isPercentage ? `${value}%` : `${value > 0 ? '✓' : '✗'}`;
        }
      }
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      },
      ticks: {
        color: '#A5D6A7',
        font: {
          size: 12
        }
      }
    },
    y: {
      min: 0,
      max: props.isPercentage ? 100 : 1,
      grid: {
        color: 'rgba(46, 125, 50, 0.2)'
      },
      ticks: {
        color: '#A5D6A7',
        stepSize: props.isPercentage ? 25 : 1,
        callback: (value: any) => {
          if (props.isPercentage) {
            return `${value}%`;
          }
          return value === 1 ? '✓' : '';
        }
      }
    }
  }
}));
</script>

<style scoped>
.chart-container {
  background: rgba(46, 125, 50, 0.15);
  border-radius: 16px;
  padding: 20px;
  height: 250px;
  border: 1px solid rgba(102, 187, 106, 0.2);
  backdrop-filter: blur(5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
</style>
