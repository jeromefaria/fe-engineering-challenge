<template>
  <section>
    <h1 class="sr-only">All Pokemon</h1>
    <!-- 📊 Progress Overview -->
    <ProgressOverview :caughtCount="store.caughtCount" :totalCount="allPokemon.length" />
    <ToolBar
      v-model="searchTerm"
      searchPlaceholder="Filter by name…"
      :showViewToggle="true"
      :currentView="viewMode"
      @view-change="handleViewChange"
    >
      <label for="filter-type" class="sr-only">Filter by type</label>
      <select id="filter-type" v-model="filterType" class="toolbar-select" data-test="filter-type">
        <option value="">All types</option>
        <option v-for="t in allTypes" :key="t" :value="t">{{ t }}</option>
      </select>
      <label for="min-height" class="sr-only">Minimum height</label>
      <input
        id="min-height"
        v-model.number="minHeight"
        type="number"
        class="toolbar-input height-input"
        placeholder="Min height"
        min="0"
        data-test="min-height"
      />
      <label for="max-height" class="sr-only">Maximum height</label>
      <input
        id="max-height"
        v-model.number="maxHeight"
        type="number"
        class="toolbar-input height-input"
        placeholder="Max height"
        min="0"
        data-test="max-height"
      />
      <label for="sort-key" class="sr-only">Sort by</label>
      <select id="sort-key" v-model="sortKey" class="toolbar-select" data-test="sort-key">
        <option value="name">Name</option>
        <option value="height">Height</option>
        <option value="weight">Weight</option>
        <option value="caughtAt">Caught At</option>
      </select>
      <label for="sort-order" class="sr-only">Sort order</label>
      <select id="sort-order" v-model="sortOrder" class="toolbar-select" data-test="sort-order">
        <option value="asc">Asc</option>
        <option value="desc">Desc</option>
      </select>
    </ToolBar>
    <div v-if="store.error && !store.isOffline" class="error-message" role="alert">
      {{ store.error }}
      <button
        @click="retryFetch"
        type="button"
        class="retry-button"
        aria-label="Retry loading Pokemon data"
      >
        Retry
      </button>
    </div>
    <div v-else-if="store.isOffline && allPokemon.length > 0" class="warning-message" role="alert">
      You're offline. Showing cached data.
      <button
        @click="retryFetch"
        type="button"
        class="retry-button"
        aria-label="Retry connection to Pokemon API"
      >
        Retry Connection
      </button>
    </div>
    <div v-else-if="filteredAndSortedPokemon.length === 0 && !store.loading" class="empty">
      No Pokémon found.
    </div>
    <template v-else>
      <div v-if="viewMode === 'grid'" class="cards">
        <PokemonCard
          v-for="pokemon in filteredAndSortedPokemon"
          :key="pokemon.id"
          :pokemon="pokemon"
          :isCaught="!!caughtPokemon[pokemon.name]"
          @catch="handleCatch"
          @release="handleRelease"
        />
      </div>
      <PokemonTable
        v-else
        :pokemonList="filteredAndSortedPokemon"
        :caughtPokemonMap="caughtPokemon"
        @catch="handleCatch"
        @release="handleRelease"
        data-test="pokemon-table"
      />
    </template>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import ToolBar from '@/components/ToolBar.vue';
import PokemonCard from '@/components/PokemonCard.vue';
import PokemonTable from '@/components/PokemonTable.vue';
import ProgressOverview from '@/components/ProgressOverview.vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import { usePokemonFilter } from '@/composables/usePokemonFilter';
import { useNotification } from '@/composables/useNotification';

const store = usePokedexStore();
const { showError, showSuccess, showInfo } = useNotification();

const error = ref('');
const searchTerm = ref('');
const filterType = ref('');
const minHeight = ref(null);
const maxHeight = ref(null);
const sortKey = ref('name');
const sortOrder = ref('asc');
const viewMode = computed(() => store.viewMode);
const allPokemon = computed(() => store.allPokemon || []);
const caughtPokemon = computed(() => store.caughtPokemon || {});
const allTypes = computed(() =>
  Array.from(new Set(allPokemon.value.flatMap(p => p.types?.map(t => t.type.name) ?? [])))
);

const handleViewChange = mode => store.setViewMode(mode);

const { filteredAndSortedPokemon } = usePokemonFilter(
  allPokemon,
  searchTerm,
  filterType,
  sortKey,
  sortOrder,
  minHeight,
  maxHeight
);

// Watch for store errors and show notifications
watch(
  () => store.error,
  newError => {
    if (newError) {
      if (store.isOffline && allPokemon.value.length > 0) {
        showInfo('Showing cached data. ' + newError);
      } else {
        showError(newError);
      }
    }
  }
);

// Handle catching Pokemon with notification
const handleCatch = async pokemon => {
  await store.catchPokemon(pokemon);
  showSuccess(`${pokemon.name} caught successfully!`);
};

// Wrap release to extract pokemon name and show notification
const handleRelease = pokemon => {
  store.uncatchPokemon(pokemon.name);
  showInfo(`${pokemon.name} released`);
};

// Retry fetching data
const retryFetch = async () => {
  try {
    await store.fetchAllPokemon(true); // Force refresh
    showSuccess('Data loaded successfully!');
  } catch (err) {
    // Error is already handled by the store
  }
};

onMounted(() => {
  // Show info if using cached data
  if (allPokemon.value.length > 0 && !store.loading) {
    showInfo('Loaded Pokémon from cache', 2000);
  }
});
</script>
