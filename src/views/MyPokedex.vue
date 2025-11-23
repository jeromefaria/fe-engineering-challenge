<template>
  <section>
    <h1 class="sr-only">My Pokedex</h1>
    <ProgressOverview :caughtCount="store.caughtCount" :totalCount="store.allPokemon.length" />
    <ToolBar
      v-model="filterTerm"
      searchPlaceholder="Filter by name..."
      :showViewToggle="!isMobile"
      :currentView="viewMode"
      @view-change="handleViewChange"
    >
      <label for="my-filter-type" class="sr-only">Filter by type</label>
      <select
        id="my-filter-type"
        v-model="filterType"
        class="toolbar-select"
        data-test="filter-type"
      >
        <option value="">All types</option>
        <option v-for="t in allTypes" :value="t" :key="t">{{ t }}</option>
      </select>
      <label for="my-filter-caught" class="sr-only">Filter by caught date</label>
      <select
        id="my-filter-caught"
        v-model="filterCaughtAt"
        class="toolbar-select"
        data-test="filter-caught-at"
      >
        <option value="">All dates</option>
        <option value="today">Today</option>
        <option value="week">Last 7 days</option>
        <option value="month">Last 30 days</option>
      </select>
      <label for="my-sort-key" class="sr-only">Sort by</label>
      <select id="my-sort-key" v-model="sortKey" class="toolbar-select" data-test="sort-key">
        <option value="name">Name</option>
        <option value="height">Height</option>
        <option value="type">Types</option>
        <option value="caughtAt">Caught At</option>
      </select>
      <label for="my-sort-order" class="sr-only">Sort order</label>
      <select id="my-sort-order" v-model="sortOrder" class="toolbar-select" data-test="sort-order">
        <option value="asc">Asc</option>
        <option value="desc">Desc</option>
      </select>
      <button
        @click="toggleSelectAll"
        type="button"
        class="btn-secondary"
        data-test="select-all"
        :disabled="filteredAndSortedPokemon.length === 0"
        :aria-label="isAllSelected ? 'Deselect all Pokemon' : 'Select all Pokemon'"
      >
        {{ isAllSelected ? 'Deselect All' : 'Select All' }}
      </button>
      <button
        @click="bulkRelease"
        type="button"
        class="btn-secondary"
        data-test="bulk-release"
        :disabled="selectedPokemonNames.length === 0"
        :aria-label="`Release ${selectedPokemonNames.length} selected Pokemon`"
      >
        Release Selected
      </button>
      <button
        @click="exportCSV"
        type="button"
        class="export-button"
        aria-label="Export all caught Pokemon to CSV file"
      >
        Export to CSV
      </button>
    </ToolBar>
    <div v-if="filteredAndSortedPokemon.length === 0" class="empty">
      You haven't caught any Pokémon yet.
    </div>
    <div v-else-if="viewMode === 'grid'" class="grid">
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
            <PokemonTypesList :types="pokemon.types || []" />
          </div>
        </div>
        <ul class="stat-list" v-if="pokemon.stats && pokemon.stats.length">
          <li v-for="stat in pokemon.stats" :key="stat.stat.name">
            <span class="stat-label">{{ formatStatLabel(stat.stat.name) }}:</span>
            <span class="stat-value">{{ stat.base_stat }}</span>
          </li>
        </ul>
        <textarea
          v-model="notes[pokemon.name]"
          placeholder="Add notes"
          @blur="updateNotes(pokemon.name, notes[pokemon.name])"
          class="notes-textarea"
        ></textarea>
        <div class="caught-at">
          <strong>Caught on:</strong>
          {{ formatDate(pokemon.caughtAt) }}
        </div>
        <div class="button-group">
          <button
            @click="releasePokemon(pokemon.name)"
            class="btn-secondary btn-release"
            :data-test="`release-${pokemon.name}`"
          >
            Release
          </button>
          <button
            @click="handleShare(pokemon)"
            class="btn-share"
            :data-test="`share-${pokemon.name}`"
            :title="`Share ${pokemon.name}!`"
          >
            <ShareIcon :size="16" />
            Share
          </button>
        </div>
        <div
          v-if="shareMessages[pokemon.name]"
          class="share-message"
          :class="shareMessageClasses[pokemon.name]"
        >
          {{ shareMessages[pokemon.name] }}
        </div>
      </div>
    </div>
    <PokemonTable
      v-else
      :pokemonList="filteredAndSortedPokemon"
      :isCaught="true"
      :showCheckboxes="true"
      :showCaughtAt="true"
      :showNotes="true"
      :selectedPokemonNames="selectedPokemonNames"
      @toggle-selection="toggleSelection"
      @toggle-select-all="toggleSelectAll"
      @release="releasePokemon"
      @update-notes="updateNotes"
      data-test="pokemon-table"
    />
  </section>
</template>

<script setup>
import { shallowReactive, watch, computed, ref } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import ToolBar from '@/components/ToolBar.vue';
import PokemonTable from '@/components/PokemonTable.vue';
import PokemonTypesList from '@/components/PokemonTypesList.vue';
import ShareIcon from '@/components/icons/ShareIcon.vue';
import ProgressOverview from '@/components/ProgressOverview.vue';
import placeholderImage from '@/assets/placeholder.png';
import { useDateFormat } from '@/composables/useDateFormat';
import { usePokemonFilter } from '@/composables/usePokemonFilter';
import { useSharePokemon } from '@/composables/useSharePokemon';
import { useShareMessages } from '@/composables/useShareMessages';
import { useSelection } from '@/composables/useSelection';
import { useNotification } from '@/composables/useNotification';
import { useViewportDetection } from '@/composables/useViewportDetection';
import { formatStatLabel } from '@/utils/pokemon';
import { exportCaughtPokemonToCSV } from '@/utils/csv';
import { VIEW_MODES } from '@/constants/pokemon';

const store = usePokedexStore();
const { isMobile } = useViewportDetection();
const filterTerm = ref('');
const filterType = ref('');
const filterCaughtAt = ref('');
const sortKey = ref('name');
const sortOrder = ref('asc');
const loadingImages = shallowReactive({});
const notes = shallowReactive({});
const viewMode = computed(() => (isMobile.value ? VIEW_MODES.GRID : store.viewMode));
const caughtPokemonList = computed(() => store.caughtPokemonList || []);
// Use cached allTypes from store instead of recalculating
const allTypes = computed(() => {
  // Filter to only show types from caught pokemon
  const caughtTypes = new Set();
  caughtPokemonList.value.forEach(pokemon => {
    pokemon.types?.forEach(({ type: { name } }) => caughtTypes.add(name));
  });
  return Array.from(caughtTypes).sort();
});
const { formatDate } = useDateFormat();
const { shareMessage, shareMessageClass, handleShare: shareAction } = useSharePokemon();
const { shareMessages, shareMessageClasses, handleShare: handleShareMessage } = useShareMessages();
const {
  selectedItems: selectedPokemonNames,
  toggleSelection,
  toggleSelectAll: toggleSelectAllItems,
  allSelected
} = useSelection(({ name }) => name);
const { showInfo } = useNotification();
const handleViewChange = mode => store.setViewMode(mode);
const toggleSelectAll = () => toggleSelectAllItems(filteredAndSortedPokemon.value);
const isAllSelected = computed(() => allSelected(filteredAndSortedPokemon.value));
const exportCSV = () => exportCaughtPokemonToCSV(store.caughtPokemonList);
const onImageLoad = name => (loadingImages[name] = false);
const onImageError = name => (loadingImages[name] = false);
const handleShare = pokemon =>
  handleShareMessage(pokemon, shareAction, { shareMessage, shareMessageClass }, true);

const updateNotes = (name, newNotes) => {
  notes[name] = newNotes;
  store.updateNotes(name, newNotes);
};

const releasePokemon = name => {
  store.uncatchPokemon(name);
  showInfo(`${name} released`);
};

const bulkRelease = () => {
  const count = selectedPokemonNames.value.length;
  selectedPokemonNames.value.forEach(name => store.uncatchPokemon(name));
  selectedPokemonNames.value = [];
  showInfo(`${count} Pokémon released`);
};

const { filteredAndSortedPokemon } = usePokemonFilter(
  caughtPokemonList,
  filterTerm,
  filterType,
  sortKey,
  sortOrder,
  filterCaughtAt
);

watch(
  () => store.caughtPokemonList,
  newList => {
    newList.forEach(({ name, notes: pNotes }) => {
      if (!(name in loadingImages)) loadingImages[name] = true;
      if (!(name in notes)) notes[name] = pNotes || '';
    });
  },
  { immediate: true }
);
</script>

<style scoped>
.pokemon-card {
  position: relative;
}

.button-group {
  padding: 0.375rem 0;
}
</style>
