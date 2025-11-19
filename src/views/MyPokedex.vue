<template>
  <section>
    <button @click="exportCSV" class="export-button">Export to CSV</button>
    <div v-if="caughtCount === 0" class="empty">You haven't caught any Pokémon yet.</div>
    <div v-else class="grid">
      <div v-for="pokemon in caughtPokemonList" :key="pokemon.id" class="pokemon-card">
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
        <h3>{{ pokemon.name }}</h3>
        <textarea
          v-model="notes[pokemon.name]"
          placeholder="Add notes"
          @blur="updateNotes(pokemon.name)"
          class="notes-textarea"
        ></textarea>
        <p class="caught-at">Caught on: {{ formatDate(pokemon.caughtAt) }}</p>
        <button @click="releasePokemon(pokemon.name)" class="btn btn-secondary">Release</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { reactive, watch } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import placeholderImage from '@/assets/placeholder.png';
import { exportCaughtPokemonToCSV } from '@/utils/csv';

const store = usePokedexStore();

const caughtPokemonList = store.caughtPokemonList;
const caughtCount = store.caughtCount;

const loadingImages = reactive({});
function initLoadingImages() {
  caughtPokemonList.forEach(p => {
    loadingImages[p.name] = true;
  });
}
initLoadingImages();

watch(
  () => store.caughtPokemonList,
  () => {
    caughtPokemonList.forEach(p => {
      if (!(p.name in loadingImages)) loadingImages[p.name] = true;
    });
  }
);

const notes = reactive({});
caughtPokemonList.forEach(p => {
  notes[p.name] = p.notes || '';
});
watch(
  () => store.caughtPokemonList,
  newList => {
    newList.forEach(p => {
      if (!(p.name in notes)) notes[p.name] = p.notes || '';
    });
  }
);

function onImageLoad(name) {
  loadingImages[name] = false;
}

function onImageError(name) {
  loadingImages[name] = false;
}

function updateNotes(name) {
  store.updateNotes(name, notes[name]);
}

function releasePokemon(name) {
  store.uncatchPokemon(name);
}

function exportCSV() {
  exportCaughtPokemonToCSV(store.caughtPokemonList);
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
.export-button {
  padding: 0.5rem 1rem;
  margin-bottom: 1rem;
  background-color: #0078d4;
  border: none;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}
.export-button:hover {
  background-color: #005a9e;
}

.image-wrapper {
  position: relative;
  width: 96px;
  height: 96px;
  margin-bottom: 0.5rem;
}

.pokemon-image {
  width: 96px;
  height: 96px;
  object-fit: contain;
  display: block;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 4px solid #ccc;
  border-top: 4px solid #0078d4;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 32px auto;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.pokemon-card {
  border: 1px solid #ddd;
  padding: 1rem;
  border-radius: 6px;
}

.notes-textarea {
  width: 100%;
  min-height: 60px;
  margin-bottom: 0.5rem;
  resize: vertical;
}

.caught-at {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.btn-secondary {
  background-color: #aaa;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  color: white;
  cursor: pointer;
}
</style>
