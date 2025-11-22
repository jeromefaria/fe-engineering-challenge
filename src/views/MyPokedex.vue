<template>
  <section>
    <!-- 🔧 Toolbar: filter by name, type; sort by field/order; bulk release -->
    <div class="toolbar">
      <input
        v-model="filterTerm"
        placeholder="Filter by name..."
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
    </div>

    <!-- 📋 Empty state -->
    <div v-if="filteredAndSortedPokemon.length === 0" class="empty">
      You haven't caught any Pokémon yet.
    </div>

    <!-- 🎮 Grid view with cards -->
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
          @blur="updateNotes(pokemon.name)"
          class="notes-textarea"
        ></textarea>

        <div class="caught-at">Caught on: {{ formatDate(pokemon.caughtAt) }}</div>

        <!-- 🎮 Button group for actions -->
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

        <!-- 💬 Share feedback message -->
        <transition name="fade">
          <div
            v-if="shareMessages[pokemon.name]"
            class="share-message"
            :class="shareMessageClasses[pokemon.name]"
          >
            {{ shareMessages[pokemon.name] }}
          </div>
        </transition>
      </div>
    </div>
  </section>
</template>

<script setup>
import { reactive, watch, computed, ref, onMounted } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import placeholderImage from '@/assets/placeholder.png';
import { sharePokemon } from '@/utils/share';
import { SHARE_MESSAGES, TIMINGS, STAT_LABELS } from '@/constants/pokemon';
import { exportCaughtPokemonToCSV } from '@/utils/csv';

/**
 * 🎮 MyPokedex View Component
 * Displays caught Pokémon with filtering, sorting, notes, and share functionality
 */

// 🏪 Store access
const store = usePokedexStore();

// 🎨 Reactive state
const filterTerm = ref('');
const filterType = ref('');
const sortKey = ref('name');
const sortOrder = ref('asc');
const selectedPokemonNames = ref([]);
const loadingImages = reactive({});
const allTypes = ref([]);
const notes = reactive({});

// 💬 Share state - per-pokemon messages
const shareMessages = reactive({});
const shareMessageClasses = reactive({});

// 🔄 Watch for changes and update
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

/**
 * 🎬 Lifecycle: fetch all types on mount
 */
onMounted(async () => {
  allTypes.value = await fetchAllTypes();
});

/**
 * 🖼️ Handle successful image load
 * @param {string} name - Pokemon name
 */
function onImageLoad(name) {
  loadingImages[name] = false;
}

/**
 * ❌ Handle image load error
 * @param {string} name - Pokemon name
 */
function onImageError(name) {
  loadingImages[name] = false;
}

/**
 * 📝 Update notes for a Pokemon
 * @param {string} name - Pokemon name
 */
function updateNotes(name) {
  store.updateNotes(name, notes[name]);
}

/**
 * 🔓 Release a single Pokemon
 * @param {string} name - Pokemon name
 */
function releasePokemon(name) {
  store.uncatchPokemon(name);
}

/**
 * 📦 Export caught Pokemon to CSV
 */
function exportCSV() {
  exportCaughtPokemonToCSV(store.caughtPokemonList);
}

/**
 * 🗑️ Bulk release selected Pokemon
 */
function bulkRelease() {
  selectedPokemonNames.value.forEach(name => store.uncatchPokemon(name));
  selectedPokemonNames.value = [];
}

/**
 * 📅 Format date string for display
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * 📤 Handle sharing a Pokemon
 * Uses share utility and displays feedback per Pokemon
 * @param {Object} pokemon - Pokemon to share
 */
async function handleShare(pokemon) {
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
}

/**
 * 💬 Show share feedback message for specific Pokemon
 * @param {string} pokemonName - Name of the Pokemon
 * @param {string} message - Message to display
 * @param {string} type - Message type ('success' or 'error')
 */
function showShareMessage(pokemonName, message, type) {
  shareMessages[pokemonName] = message;
  shareMessageClasses[pokemonName] = type;

  setTimeout(() => {
    shareMessages[pokemonName] = '';
  }, TIMINGS.SHARE_MESSAGE_DURATION);
}

/**
 * 🏷️ Get formatted stat label
 * @param {string} statName - Raw stat name
 * @returns {string} Formatted label
 */
function statLabel(statName) {
  return STAT_LABELS[statName] || statName.charAt(0).toUpperCase() + statName.slice(1);
}

/**
 * 🌐 Fetch all Pokemon types from API
 * @returns {Promise<Array<string>>} Array of type names
 */
async function fetchAllTypes() {
  try {
    const response = await fetch('https://pokeapi.co/api/v2/type');
    const data = await response.json();
    return data.results.map(t => t.name);
  } catch (error) {
    console.error('Failed to fetch types:', error);
    return [];
  }
}

/**
 * 🔍 Computed: Filtered and sorted Pokemon list
 * Applies all filters and sorting based on current selections
 */
const filteredAndSortedPokemon = computed(() => {
  let list = store.caughtPokemonList || [];

  // 🔍 Filter by name
  if (filterTerm.value) {
    const term = filterTerm.value.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(term));
  }

  // 🏷️ Filter by type
  if (filterType.value) {
    list = list.filter(p => {
      return p.types?.some(t => t.type.name === filterType.value);
    });
  }

  // 📊 Sort by selected key and order
  if (sortKey.value === 'name') {
    list = list.slice().sort((a, b) => {
      const aName = a.name || '';
      const bName = b.name || '';
      return sortOrder.value === 'asc' ? aName.localeCompare(bName) : bName.localeCompare(aName);
    });
  } else if (sortKey.value === 'height') {
    list = list.slice().sort((a, b) => {
      return sortOrder.value === 'asc' ? a.height - b.height : b.height - a.height;
    });
  } else if (sortKey.value === 'type') {
    list = list.slice().sort((a, b) => {
      const aType = a.types?.[0]?.type?.name ?? '';
      const bType = b.types?.[0]?.type?.name ?? '';
      return sortOrder.value === 'asc' ? aType.localeCompare(bType) : bType.localeCompare(aType);
    });
  } else if (sortKey.value === 'caughtAt') {
    list = list.slice().sort((a, b) => {
      const aTime = a.caughtAt || '';
      const bTime = b.caughtAt || '';
      return sortOrder.value === 'asc' ? aTime.localeCompare(bTime) : bTime.localeCompare(aTime);
    });
  }

  return list;
});
</script>

<style scoped>
/* ========================================
   🎨 Toolbar Styles
   ======================================== */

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
  background-color: #00785d;
  border: none;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.select-checkbox {
  margin-bottom: 0.5rem;
}

/* ========================================
   📦 Grid Layout
   ======================================== */

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 1.4rem;
  justify-items: center;
}

/* ========================================
   🎮 Pokemon Card Styles
   Component-specific overrides only
   Most styles inherited from components.css
   ======================================== */

.pokemon-card {
  width: 220px;
  position: relative;
}

.image-wrapper {
  width: 100%;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
}

.pokemon-image {
  width: 96px;
  height: 96px;
  object-fit: contain;
  border-radius: 6px;
  background: #f7f8fa;
}

.pokemon-name {
  margin-bottom: 0.5rem;
  text-transform: capitalize;
  font-size: 1.1em;
  font-weight: bold;
  color: #2c3e50;
}

.pokemon-details {
  width: 100%;
  text-align: left;
  margin-bottom: 0.7rem;
  font-size: 0.9em;
}

.detail-label {
  font-weight: bold;
  margin-right: 0.3em;
  text-transform: capitalize;
  color: #16796c;
}

.stat-list {
  list-style: none;
  margin: 0.3rem 0 0.2rem 0;
  padding: 0;
  font-size: 0.9em;
  text-align: left;
  width: 100%;
}

.stat-label {
  font-weight: bold;
  text-transform: capitalize;
  margin-right: 0.3em;
  color: #6f32bb;
}

.stat-value {
  margin-left: 0.1em;
  font-family: monospace;
  color: #2c3e50;
}

.notes-textarea {
  width: 100%;
  min-height: 60px;
  margin-bottom: 0.6rem;
  resize: vertical;
  border-radius: 4px;
  border: 1px solid #cecece;
  padding: 0.4em;
  background: #f8f8f8;
  font-size: 1em;
}

.caught-at {
  font-size: 0.87em;
  color: #666;
  margin-bottom: 0.5rem;
  text-align: left;
  width: 100%;
}

/* ========================================
   🔘 Button Styles
   Inherits from components.css
   ======================================== */

.button-group {
  display: flex;
  gap: 0.5rem;
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.3rem 0 0.3rem;
}

.btn:hover,
.btn-primary:hover,
.btn-secondary:hover,
.btn-share:hover {
  opacity: 0.85;
  transform: translateY(-1px);
}

.btn:active,
.btn-primary:active,
.btn-secondary:active,
.btn-share:active {
  transform: translateY(0);
}

/* ========================================
   💬 Share Message Feedback
   ======================================== */

.share-message {
  margin-top: 0.5rem;
  padding: 0.4rem 0.6rem;
  border-radius: 4px;
  font-size: 0.85em;
  text-align: center;
  font-weight: 500;
  width: 100%;
}

.share-message.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.share-message.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

/* ========================================
   ✨ Transitions
   ======================================== */

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ========================================
   🔄 Loading Spinner
   ======================================== */

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* ========================================
   📭 Empty State
   ======================================== */

.empty {
  color: #444;
  text-align: center;
  font-size: 1.07em;
  margin: 2.4rem 0;
}
</style>
