<template>
  <section>
    <h1 class="sr-only">All Pokemon</h1>
    <ProgressOverview :caughtCount="store.caughtCount" :totalCount="allPokemon.length" />
    <ToolBar
      v-model="searchTerm"
      searchPlaceholder="Filter by name…"
      :showViewToggle="!isMobile"
      :currentView="viewMode"
      @view-change="handleViewChange"
    >
      <label for="filter-type" class="sr-only">Filter by type</label>
      <select id="filter-type" v-model="filterType" class="toolbar-select" data-test="filter-type">
        <option value="">All types</option>
        <option v-for="t in allTypes" :key="t" :value="t">{{ t }}</option>
      </select>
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
import { useViewportDetection } from '@/composables/useViewportDetection';
import { VIEW_MODES } from '@/constants/pokemon';

const store = usePokedexStore();
const { showError, showSuccess, showInfo } = useNotification();
const { isMobile } = useViewportDetection();
const searchTerm = ref('');
const filterType = ref('');
const sortKey = ref('name');
const sortOrder = ref('asc');
const viewMode = computed(() => (isMobile.value ? VIEW_MODES.GRID : store.viewMode));
const allPokemon = computed(() => store.allPokemon || []);
const caughtPokemon = computed(() => store.caughtPokemon || {});
// Use cached allTypes from store getter instead of recalculating
const allTypes = computed(() => store.allTypes);
const handleViewChange = mode => store.setViewMode(mode);

const { filteredAndSortedPokemon } = usePokemonFilter(
  allPokemon,
  searchTerm,
  filterType,
  sortKey,
  sortOrder
);

const handleCatch = async pokemon => {
  await store.catchPokemon(pokemon);
  showSuccess(`${pokemon.name} caught successfully!`);
};

const handleRelease = pokemon => {
  store.uncatchPokemon(pokemon.name);
  showInfo(`${pokemon.name} released`);
};

const retryFetch = async () => {
  try {
    await store.fetchAllPokemon(true);
    showSuccess('Data loaded successfully!');
  } catch {
    // Error is already handled by the store and displayed to the user
  }
};

watch(
  () => store.error,
  newError => {
    if (!newError) return;
    store.isOffline && allPokemon.value.length > 0
      ? showInfo('Showing cached data. ' + newError)
      : showError(newError);
  }
);

onMounted(async () => {
  allPokemon.value.length === 0
    ? await store.fetchAllPokemon()
    : showInfo('Loaded Pokémon from cache', 2000);
});
</script>
