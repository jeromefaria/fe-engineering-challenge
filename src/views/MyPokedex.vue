<template>
  <section>
    <h1 class="sr-only">My Pokedex</h1>
    <!-- 📊 Progress Overview -->
    <ProgressOverview :caughtCount="store.caughtCount" :totalCount="store.allPokemon.length" />
    <!-- 🔧 Toolbar: filter by name, type; sort by field/order; bulk release -->
    <ToolBar
      v-model="filterTerm"
      searchPlaceholder="Filter by name..."
      :showViewToggle="true"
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
      <label for="my-min-height" class="sr-only">Minimum height</label>
      <input
        id="my-min-height"
        v-model.number="minHeight"
        type="number"
        class="toolbar-input height-input"
        placeholder="Min height"
        min="0"
        data-test="min-height"
      />
      <label for="my-max-height" class="sr-only">Maximum height</label>
      <input
        id="my-max-height"
        v-model.number="maxHeight"
        type="number"
        class="toolbar-input height-input"
        placeholder="Max height"
        min="0"
        data-test="max-height"
      />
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
    <!-- 📋 Empty state -->
    <div v-if="filteredAndSortedPokemon.length === 0" class="empty">
      You haven't caught any Pokémon yet.
    </div>
    <!-- 🎮 Grid view -->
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
            <span>
              <span v-for="(typeObj, idx) in pokemon.types" :key="typeObj.type.name">
                {{ typeObj.type.name }}<span v-if="idx !== pokemon.types.length - 1">, </span>
              </span>
            </span>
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
    <!-- 📊 Table view -->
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
import { reactive, watch, computed, ref, onMounted } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import ToolBar from '@/components/ToolBar.vue';
import PokemonTable from '@/components/PokemonTable.vue';
import ShareIcon from '@/components/icons/ShareIcon.vue';
import ProgressOverview from '@/components/ProgressOverview.vue';
import placeholderImage from '@/assets/placeholder.png';
import { useDateFormat } from '@/composables/useDateFormat';
import { usePokemonFilter } from '@/composables/usePokemonFilter';
import { useSharePokemon } from '@/composables/useSharePokemon';
import { useNotification } from '@/composables/useNotification';
import { fetchAllTypes } from '@/api/pokemon.api';
import { formatStatLabel } from '@/utils/pokemon';
import { exportCaughtPokemonToCSV } from '@/utils/csv';

const store = usePokedexStore();
const filterTerm = ref('');
const filterType = ref('');
const minHeight = ref(null);
const maxHeight = ref(null);
const filterCaughtAt = ref('');
const sortKey = ref('name');
const sortOrder = ref('asc');
const selectedPokemonNames = ref([]);
const loadingImages = reactive({});
const allTypes = ref([]);
const notes = reactive({});
const viewMode = computed(() => store.viewMode);

const { formatDate } = useDateFormat();
const { shareMessage, shareMessageClass, handleShare: shareAction } = useSharePokemon();
const { showInfo } = useNotification();

// Map share messages per pokemon for grid view
const shareMessages = reactive({});
const shareMessageClasses = reactive({});

watch(
  () => store.caughtPokemonList,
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

const handleViewChange = mode => store.setViewMode(mode);

const toggleSelection = pokemonName => {
  const index = selectedPokemonNames.value.indexOf(pokemonName);

  if (index > -1) {
    selectedPokemonNames.value.splice(index, 1);
  } else {
    selectedPokemonNames.value.push(pokemonName);
  }
};

const toggleSelectAll = () => {
  if (selectedPokemonNames.value.length === filteredAndSortedPokemon.value.length) {
    selectedPokemonNames.value = [];
  } else {
    selectedPokemonNames.value = filteredAndSortedPokemon.value.map(p => p.name);
  }
};

const onImageLoad = name => (loadingImages[name] = false);
const onImageError = name => (loadingImages[name] = false);

const updateNotes = (name, newNotes) => {
  notes[name] = newNotes;
  store.updateNotes(name, newNotes);
};

const releasePokemon = name => {
  store.uncatchPokemon(name);
  showInfo(`${name} released`);
};

const exportCSV = () => exportCaughtPokemonToCSV(store.caughtPokemonList);

const bulkRelease = () => {
  const count = selectedPokemonNames.value.length;
  selectedPokemonNames.value.forEach(name => store.uncatchPokemon(name));
  selectedPokemonNames.value = [];
  showInfo(`${count} Pokémon released`);
};

const handleShare = async pokemon => {
  // Use the composable's share action and manage per-pokemon messages for grid view
  try {
    await shareAction(pokemon, true);
    // Copy the message from composable to per-pokemon tracking
    shareMessages[pokemon.name] = shareMessage.value;
    shareMessageClasses[pokemon.name] = shareMessageClass.value;
    setTimeout(() => {
      shareMessages[pokemon.name] = '';
    }, 3000);
  } catch (error) {
    shareMessages[pokemon.name] = 'Failed to share';
    shareMessageClasses[pokemon.name] = 'error';
    setTimeout(() => {
      shareMessages[pokemon.name] = '';
    }, 3000);
  }
};

const caughtPokemonList = computed(() => store.caughtPokemonList || []);
const { filteredAndSortedPokemon } = usePokemonFilter(
  caughtPokemonList,
  filterTerm,
  filterType,
  sortKey,
  sortOrder,
  minHeight,
  maxHeight,
  filterCaughtAt
);
</script>

<style scoped>
/* Component-specific styles only - global styles in styles.css */

/* Specific positioning for this view's pokemon cards */
.pokemon-card {
  position: relative;
}

/* Adjust button group padding for this view */
.button-group {
  padding: 0.375rem 0;
}
</style>
