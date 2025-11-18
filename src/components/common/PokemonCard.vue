<template>
  <div class="pokemon-card card">
    <img
      :src="pokemon.sprites?.front_default || placeholderImage"
      :alt="pokemon.name"
      class="pokemon-image"
    />
    <h3 class="pokemon-name">{{ pokemon.name }}</h3>
    <button
      :class="['btn', isCaught ? 'btn-secondary' : 'btn-primary']"
      @click="$emit('toggle-catch', pokemon)"
    >
      {{ isCaught ? 'Release' : 'Catch' }}
    </button>
  </div>
</template>

<script setup>
// import { computed } from 'vue'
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
</style>
