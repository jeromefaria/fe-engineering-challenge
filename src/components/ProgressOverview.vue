<template>
  <div class="progress-overview" role="status" aria-live="polite">
    <div class="progress-header">
      <h2 class="progress-title">Pokédex Progress</h2>
      <div class="progress-count">
        <span class="count-caught">{{ caughtCount }}</span>
        <span class="count-separator">/</span>
        <span class="count-total">{{ totalCount }}</span>
        <span class="count-label">Pokémon caught</span>
      </div>
    </div>
    <div
      class="progress-bar-container"
      role="progressbar"
      :aria-valuenow="percentage"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="progress-bar-fill" :style="{ width: `${percentage}%` }">
        <span class="progress-percentage">{{ percentage }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  caughtCount: { type: Number, required: true },
  totalCount: { type: Number, required: true }
});

const percentage = computed(() => {
  if (props.totalCount === 0) return 0;
  return Math.round((props.caughtCount / props.totalCount) * 100);
});
</script>

<style scoped>
.progress-overview {
  background: linear-gradient(135deg, var(--pokemon-blue) 0%, var(--pokemon-blue-light) 100%);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  color: white;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.progress-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
  color: white;
}

.progress-count {
  display: flex;
  align-items: baseline;
  gap: 0.375rem;
  font-weight: 600;
}

.count-caught {
  font-size: 1.75rem;
  font-weight: 700;
  color: #ffd700;
}

.count-separator {
  font-size: 1.25rem;
  opacity: 0.8;
}

.count-total {
  font-size: 1.25rem;
  opacity: 0.9;
}

.count-label {
  font-size: 0.875rem;
  margin-left: 0.25rem;
  opacity: 0.9;
  font-weight: 500;
}

.progress-bar-container {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-md);
  height: 2rem;
  overflow: hidden;
  position: relative;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
}

.progress-bar-fill {
  background: linear-gradient(90deg, #ffd700 0%, #ffed4e 100%);
  height: 100%;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 0.75rem;
  min-width: 3rem;
}

.progress-percentage {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--pokemon-blue);
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.3);
}

/* Responsive design */
@media (max-width: 480px) {
  .progress-overview {
    padding: 1rem;
  }

  .progress-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .progress-title {
    font-size: 1.125rem;
  }

  .count-caught {
    font-size: 1.5rem;
  }

  .count-total {
    font-size: 1.125rem;
  }

  .progress-bar-container {
    height: 1.75rem;
  }
}
</style>
