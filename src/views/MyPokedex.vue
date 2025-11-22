<template>
  <section>
    <!-- 🔧 Toolbar: filter by name, type; sort by field/order; bulk release -->
    <ToolBar
      v-model="filterTerm"
      searchPlaceholder="Filter by name..."
      :showViewToggle="true"
      :currentView="viewMode"
      @view-change="handleViewChange"
    >
      <select v-model="filterType" class="toolbar-select" data-test="filter-type">
        <option value="">All types</option>
        <option v-for="t in allTypes" :value="t" :key="t">{{ t }}</option>
      </select>
      <select v-model="sortKey" class="toolbar-select" data-test="sort-key">
        <option value="name">Name</option>
        <option value="height">Height</option>
        <option value="type">Types</option>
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
            <span class="stat-label">{{ statLabel(stat.stat.name) }}:</span>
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
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
            </svg>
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
import placeholderImage from '@/assets/placeholder.png';
import { sharePokemon } from '@/utils/share';
import { SHARE_MESSAGES, TIMINGS, STAT_LABELS } from '@/constants/pokemon';
import { exportCaughtPokemonToCSV } from '@/utils/csv';

const store = usePokedexStore();
const filterTerm = ref('');
const filterType = ref('');
const sortKey = ref('name');
const sortOrder = ref('asc');
const selectedPokemonNames = ref([]);
const loadingImages = reactive({});
const allTypes = ref([]);
const notes = reactive({});
const viewMode = computed(() => store.viewMode);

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

const releasePokemon = name => store.uncatchPokemon(name);

const exportCSV = () => exportCaughtPokemonToCSV(store.caughtPokemonList);

const bulkRelease = () => {
  selectedPokemonNames.value.forEach(name => store.uncatchPokemon(name));
  selectedPokemonNames.value = [];
};

const formatDate = dateString => {
  if (!dateString) return '';

  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const handleShare = async pokemon => {
  try {
    const result = await sharePokemon(pokemon, true);

    if (result.success) {
      const message =
        result.method === 'native'
          ? SHARE_MESSAGES.SUCCESS_NATIVE
          : SHARE_MESSAGES.SUCCESS_CLIPBOARD;
      showShareMessage(pokemon.name, message, 'success');
    } else {
      showShareMessage(pokemon.name, result.error || SHARE_MESSAGES.ERROR_FAILED, 'error');
    }
  } catch (error) {
    showShareMessage(pokemon.name, SHARE_MESSAGES.ERROR_FAILED, 'error');
  }
};

const showShareMessage = (pokemonName, message, type) => {
  shareMessages[pokemonName] = message;
  shareMessageClasses[pokemonName] = type;
  setTimeout(() => {
    shareMessages[pokemonName] = '';
  }, TIMINGS.SHARE_MESSAGE_DURATION);
};

const statLabel = statName =>
  STAT_LABELS[statName] || statName.charAt(0).toUpperCase() + statName.slice(1);

const fetchAllTypes = async () => {
  try {
    const response = await fetch('https://pokeapi.co/api/v2/type');
    const data = await response.json();

    return data.results.map(t => t.name);
  } catch (error) {
    console.error('Failed to fetch types:', error);

    return [];
  }
};

const filteredAndSortedPokemon = computed(() => {
  let list = store.caughtPokemonList || [];

  // Filter by name
  if (filterTerm.value) {
    const term = filterTerm.value.toLowerCase();
    list = list.filter(
      pokemon => typeof pokemon.name === 'string' && pokemon.name.toLowerCase().includes(term)
    );
  }

  // Filter by type
  if (filterType.value) {
    list = list.filter(
      pokemon =>
        Array.isArray(pokemon.types) && pokemon.types.some(t => t?.type?.name === filterType.value)
    );
  }

  // Sort by selected key and order using switch
  const sortedList = list.slice();

  switch (sortKey.value) {
    case 'name': {
      sortedList.sort((a, b) => {
        const aName = a.name || '';
        const bName = b.name || '';

        return sortOrder.value === 'asc' ? aName.localeCompare(bName) : bName.localeCompare(aName);
      });

      break;
    }
    case 'height': {
      sortedList.sort((a, b) =>
        sortOrder.value === 'asc' ? a.height - b.height : b.height - a.height
      );

      break;
    }
    case 'type': {
      sortedList.sort((a, b) => {
        const aType = a.types?.[0]?.type?.name ?? '';
        const bType = b.types?.[0]?.type?.name ?? '';

        return sortOrder.value === 'asc' ? aType.localeCompare(bType) : bType.localeCompare(aType);
      });

      break;
    }
    case 'caughtAt': {
      sortedList.sort((a, b) => {
        const aTime = a.caughtAt || '';
        const bTime = b.caughtAt || '';

        return sortOrder.value === 'asc' ? aTime.localeCompare(bTime) : bTime.localeCompare(aTime);
      });

      break;
    }
  }

  return sortedList;
});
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
