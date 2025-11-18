<template>
  <section class="my-pokedex container">
    <h1>My Pokédex</h1>
    <div v-if="caughtCount === 0" class="empty">You haven't caught any Pokémon yet.</div>
    <div v-else class="grid">
      <div v-for="pokemon in caughtPokemonList" :key="pokemon.id" class="pokemon-card card">
        <div class="image-wrapper">
          <img
            v-show="!loadingImages[pokemon.name]"
            :src="pokemon.sprites?.front_default || placeholderImage"
            :alt="pokemon.name"
            @load="onImageLoad(pokemon.name)"
            @error="onImageError(pokemon.name)"
            class="pokemon-image"
          />
          <div v-if="loadingImages[pokemon.name]" class="spinner"></div>
        </div>
        <h3 class="pokemon-name">{{ pokemon.name }}</h3>
        <p class="caught-at">Caught on: {{ formatDate(pokemon.caughtAt) }}</p>
        <button class="btn btn-secondary" @click="releasePokemon(pokemon.name)">Release</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import placeholderImage from '@/assets/placeholder.png';

const store = usePokedexStore();

const caughtPokemonList = store.caughtPokemonList;
const caughtCount = store.caughtCount;

// Reactive object tracking loading state per Pokémon
const loadingImages = ref({});

// Whenever caughtPokemonList changes, reset loading states
watch(
  caughtPokemonList,
  newList => {
    const newLoadingState = {};
    newList.forEach(pokemon => {
      newLoadingState[pokemon.name] = true;
    });
    loadingImages.value = newLoadingState;
  },
  { immediate: true }
);

function onImageLoad(name) {
  loadingImages.value[name] = false;
}

function onImageError(name) {
  loadingImages.value[name] = false;
}

function releasePokemon(name) {
  store.uncatchPokemon(name);
}

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
</script>

<style scoped>
.image-wrapper {
  height: 96px;
  margin-bottom: 0.5rem;
  position: relative;
  width: 96px;
}

.pokemon-image {
  display: block;
  height: 96px;
  object-fit: contain;
  width: 96px;
}

.spinner {
  animation: spin 1s linear infinite;
  border-radius: 50%;
  border-top: 4px solid var(--color-primary);
  border: 4px solid var(--color-border);
  height: 32px;
  margin: 32px auto;
  width: 32px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
