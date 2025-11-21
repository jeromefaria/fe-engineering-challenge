<template>
  <section>
    <!-- Toolbar: filter by name, type; sort by field/order; bulk release -->
    <div class="toolbar">
      <input
        v-model="filterTerm"
        placeholder="Filter by name…"
        class="toolbar-input"
        data-test="filter-name"
      />
      <select v-model="filterType" class="toolbar-select" data-test="filter-type">
        <option value="">All types</option>
        <option v-for="t in allTypes" :value="t" :key="t">{{ t }}</option>
      </select>
      <select v-model="sortKey" class="toolbar-select" data-test="sort-key">
        <option value="name">Name</option>
        <option value="height">Height</option>
        <option value="type">Type</option>
        <option value="caughtAt">Caught At</option>
      </select>
      <select v-model="sortOrder" class="toolbar-select" data-test="sort-order">
        <option value="asc">Asc</option>
        <option value="desc">Desc</option>
      </select>
      <button
        @click="bulkRelease"
        class="btn-secondary"
        data-test="bulk-release"
        :disabled="selectedPokemonNames.length === 0"
      >
        Release Selected
      </button>
      <button @click="exportCSV" class="export-button">Export to CSV</button>
    </div>

    <div v-if="filteredAndSortedPokemon.length === 0" class="empty">
      You haven't caught any Pokémon yet.
    </div>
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
        <h3 class="pokemon-name">{{ pokemon.name }}</h3>
        <div class="pokemon-details">
          <div><span class="detail-label">Height:</span> {{ pokemon.height }}</div>
          <div><span class="detail-label">Weight:</span> {{ pokemon.weight }}</div>
          <div>
            <span class="detail-label">Types:</span>
            <span>
              <span v-for="(typeObj, idx) in pokemon.types" :key="typeObj.type.name">
                {{ typeObj.type.name }}<span v-if="idx !== pokemon.types.length - 1">, </span>
              </span>
            </span>
          </div>
          <ul class="stat-list" v-if="pokemon.stats && pokemon.stats.length">
            <li v-for="stat in pokemon.stats" :key="stat.stat.name">
              <span class="stat-label">{{ stat.stat.name }}:</span>
              <span class="stat-value">{{ stat.base_stat }}</span>
            </li>
          </ul>
        </div>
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
const sortKey = ref('name'); // options: name, height, type, caughtAt
const sortOrder = ref('asc');
const selectedPokemonNames = ref([]);
const loadingImages = reactive({});
const allTypes = ref([]);
const notes = reactive({});

watch(
  caughtPokemonList,
  newList => {
    newList.forEach(p => {
      if (!(p.name in loadingImages)) loadingImages[p.name] = true;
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

// Core filtering and sorting logic
const filteredAndSortedPokemon = computed(() => {
  let list = caughtPokemonList.value;

  // By name
  if (filterTerm.value) {
    const search = filterTerm.value.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(search));
  }
  // By type
  if (filterType.value) {
    list = list.filter(p => p.types && p.types.some(t => t.type.name === filterType.value));
  }
  // Sorting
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
.toolbar {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
  align-items: center;
}
.toolbar-input,
.toolbar-select {
  padding: 0.45em 0.7em;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 1em;
}
.export-button {
  padding: 0.5rem 1rem;
  background-color: #0078d4;
  border: none;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}
.select-checkbox {
  margin-bottom: 0.5rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 1.4rem;
  justify-items: center;
}
.pokemon-card {
  width: 220px;
  border: 1px solid #ededed;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  padding: 1.2rem 1rem 1rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 370px;
  transition: box-shadow 0.2s;
}
.pokemon-card:hover {
  box-shadow: 0 4px 18px rgba(34, 34, 34, 0.13);
}
.image-wrapper {
  width: 96px;
  height: 96px;
  margin-bottom: 0.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pokemon-image {
  width: 96px;
  height: 96px;
  object-fit: contain;
  border-radius: 6px;
  background: #f7f8fa;
}
.pokemon-name {
  margin-bottom: 0.4rem;
  text-transform: capitalize;
  font-size: 1.18em;
  font-weight: bold;
  color: #242424;
}
.pokemon-details {
  width: 100%;
  text-align: left;
  margin-bottom: 0.7rem;
  font-size: 0.98em;
}
.detail-label {
  font-weight: bold;
  margin-right: 0.23em;
  text-transform: capitalize;
  color: #1676c1;
}
.stat-list {
  list-style: none;
  margin: 0.3rem 0 0.2rem 0;
  padding: 0;
  font-size: 0.94rem;
  text-align: left;
  width: 100%;
}
.stat-label {
  font-weight: bold;
  text-transform: capitalize;
  margin-right: 0.3em;
  color: #5f32b6;
}
.stat-value {
  margin-left: 0.18em;
  font-family: monospace;
  color: #242424;
}
.notes-textarea {
  width: 100%;
  min-height: 56px;
  margin-bottom: 0.6rem;
  resize: vertical;
  border-radius: 6px;
  border: 1px solid #ececec;
  padding: 0.4em;
  background: #f8f8f8;
  font-size: 1em;
}
.caught-at {
  font-size: 0.89rem;
  color: #666;
  margin-bottom: 0.5rem;
  text-align: left;
  width: 100%;
}
.btn,
.btn-secondary,
.btn-primary {
  border-radius: 7px;
  border: none;
  cursor: pointer;
  font-weight: bold;
  padding: 0.53rem 1.05rem;
  margin-top: 0.12rem;
  font-size: 1em;
  transition:
    background 0.18s,
    color 0.18s;
}
.btn-primary {
  background-color: #dc0a2d;
  color: #fff;
}
.btn-secondary {
  background-color: #aaa;
  color: #fff;
}
.btn:hover,
.btn-primary:hover,
.btn-secondary:hover {
  opacity: 0.9;
}
.details-slot {
  margin-top: 0.6rem;
  width: 100%;
}
.empty {
  color: #444;
  text-align: center;
  font-size: 1.07em;
  margin: 2.4rem 0;
}
</style>
