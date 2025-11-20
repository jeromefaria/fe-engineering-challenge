<template>
  <div class="pokemon-card card">
    <img
      :src="pokemon.sprites?.front_default || placeholderImage"
      :alt="pokemon.name"
      class="pokemon-image"
    />
    <h3 class="pokemon-name">{{ pokemon.name }}</h3>
    <ul class="stat-list">
      <li v-for="stat in pokemon.stats" :key="stat.stat.name">
        <span class="stat-label">{{ stat.stat.name }}:</span>
        <span class="stat-value">{{ stat.base_stat }}</span>
      </li>
    </ul>
    <button
      :class="['btn', isCaught ? 'btn-secondary' : 'btn-primary']"
      @click="$emit('toggle-catch', pokemon)"
    >
      {{ isCaught ? 'Release' : 'Catch' }}
    </button>
    <!-- Render details slot if provided -->
    <div class="details-slot">
      <slot name="details" />
    </div>
  </div>
</template>

<script setup>
import placeholderImage from '@/assets/placeholder.png';

// Props
const props = defineProps({
  pokemon: {
    type: Object,
    required: true
  },
  isCaught: {
    type: Boolean,
    required: true
  }
});
</script>

<style scoped>
.pokemon-card {
  align-items: center;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  text-align: center;
}

.pokemon-image {
  height: 96px;
  margin-bottom: 0.5rem;
  object-fit: contain;
  width: 96px;
}

.pokemon-name {
  margin-bottom: 0.5rem;
  text-transform: capitalize;
}

.btn {
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-weight: bold;
  padding: 0.5rem 1rem;
}

.btn-primary {
  background-color: #dc0a2d;
  color: white;
}

.btn-secondary {
  background-color: #aaa;
  color: white;
}

.btn:hover {
  opacity: 0.85;
}
.details-slot {
  margin-top: 0.5rem;
  width: 100%;
  /* Optional: display:none when no slot content, handled automatically if slot empty */
}

.stat-list {
  list-style: none;
  margin: 0.5rem 0;
  padding: 0;
  font-size: 0.95rem;
}
.stat-label {
  font-weight: bold;
  text-transform: capitalize;
}
.stat-value {
  margin-left: 0.25em;
}
</style>
