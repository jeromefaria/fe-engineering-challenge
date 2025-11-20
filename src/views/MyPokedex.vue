<template>
  <section>
    <button @click="exportCSV" class="export-button">Export to CSV</button>

    <!-- Filter, sort, bulk controls -->
    <div class="toolbar">
      <input v-model="filterTerm" placeholder="Filter by name…" />
      <select v-model="filterType">
        <option value="">All types</option>
        <option v-for="type in allTypes" :key="type" :value="type">{{ type }}</option>
      </select>
      <select v-model="sortKey">
        <option value="name">Name</option>
        <option value="height">Height</option>
        <option value="type">Type</option>
        <option value="caughtAt">Caught Timestamp</option>
      </select>
      <select v-model="sortOrder">
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
      <button
        @click="bulkRelease"
        :disabled="selectedPokemonNames.length === 0"
        class="btn btn-secondary"
      >
        Release Selected
      </button>
    </div>

    <div v-if="caughtCount.value === 0" class="empty">You haven't caught any Pokémon yet.</div>
    <div v-else class="grid">
      <div v-for="pokemon in filteredAndSortedPokemon" :key="pokemon.id" class="pokemon-card">
        <input
          type="checkbox"
          v-model="selectedPokemonNames"
          :value="pokemon.name"
          class="select-checkbox"
        />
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
        <ul class="stat-list" v-if="pokemon.stats && pokemon.stats.length">
          <li v-for="stat in pokemon.stats" :key="stat.stat.name">
            <span class="stat-label">{{ stat.stat.name }}:</span>
            <span class="stat-value">{{ stat.base_stat }}</span>
          </li>
        </ul>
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
import { reactive, watch, computed, ref, onMounted } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import placeholderImage from '@/assets/placeholder.png';
import { exportCaughtPokemonToCSV } from '@/utils/csv';
import { fetchAllTypes } from '@/api/pokemon.api';

const store = usePokedexStore();
const caughtPokemonList = computed(() => store.caughtPokemonList);
const caughtCount = computed(() => store.caughtCount);

const filterTerm = ref('');
const filterType = ref('');
const sortKey = ref('name'); // name, height, type, caughtAt
const sortOrder = ref('asc');
const selectedPokemonNames = ref([]);

const loadingImages = reactive({});
const allTypes = ref([]);

watch(
  caughtPokemonList,
  newList => {
    newList.forEach(p => {
      if (!(p.name in loadingImages)) loadingImages[p.name] = true;
    });
  },
  { immediate: true }
);

const notes = reactive({});
watch(
  caughtPokemonList,
  newList => {
    newList.forEach(p => {
      if (!(p.name in notes)) notes[p.name] = p.notes || '';
    });
  },
  { immediate: true }
);

onMounted(async () => {
  allTypes.value = await fetchAllTypes();
});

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
  exportCaughtPokemonToCSV(caughtPokemonList.value);
}

function bulkRelease() {
  selectedPokemonNames.value.forEach(name => store.uncatchPokemon(name));
  selectedPokemonNames.value = [];
}

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

const filteredAndSortedPokemon = computed(() => {
  let list = caughtPokemonList.value;
  // Filter by name
  if (filterTerm.value) {
    const search = filterTerm.value.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(search));
  }
  // Filter by type
  if (filterType.value) {
    list = list.filter(p => p.types && p.types.some(t => t.type.name === filterType.value));
  }
  // Sort logic
  if (sortKey.value === 'name') {
    list = list
      .slice()
      .sort((a, b) =>
        sortOrder.value === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
  } else if (sortKey.value === 'height') {
    list = list
      .slice()
      .sort((a, b) => (sortOrder.value === 'asc' ? a.height - b.height : b.height - a.height));
  } else if (sortKey.value === 'type') {
    list = list.slice().sort((a, b) => {
      const aType = a.types?.[0]?.type?.name ?? '';
      const bType = b.types?.[0]?.type?.name ?? '';
      return sortOrder.value === 'asc' ? aType.localeCompare(bType) : bType.localeCompare(aType);
    });
  } else if (sortKey.value === 'caughtAt') {
    list = list
      .slice()
      .sort((a, b) =>
        sortOrder.value === 'asc'
          ? (a.caughtAt || '').localeCompare(b.caughtAt || '')
          : (b.caughtAt || '').localeCompare(a.caughtAt || '')
      );
  }
  return list;
});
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
.toolbar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.select-checkbox {
  margin-bottom: 0.5rem;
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
