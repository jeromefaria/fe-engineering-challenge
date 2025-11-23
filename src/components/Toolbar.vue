<template>
  <div class="toolbar" v-bind="$attrs">
    <label for="search-pokemon" class="sr-only">Search Pokemon</label>
    <input
      id="search-pokemon"
      v-model="searchInput"
      type="search"
      class="toolbar-input search-input"
      :placeholder="searchPlaceholder"
      :aria-label="searchPlaceholder"
      data-test="search-input"
      @input="handleInput"
    />
    <div v-if="showViewToggle" class="view-toggle" role="group" aria-label="View mode">
      <button
        @click="handleViewChange('grid')"
        type="button"
        :class="['view-toggle__btn', { 'view-toggle__btn--active': currentView === 'grid' }]"
        :aria-pressed="currentView === 'grid'"
        aria-label="Switch to grid view"
        data-test="view-grid-btn"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
        <span class="view-toggle__label">Grid</span>
      </button>
      <button
        @click="handleViewChange('table')"
        type="button"
        :class="['view-toggle__btn', { 'view-toggle__btn--active': currentView === 'table' }]"
        :aria-pressed="currentView === 'table'"
        aria-label="Switch to table view"
        data-test="view-table-btn"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
        <span class="view-toggle__label">Table</span>
      </button>
    </div>
    <slot />
  </div>
</template>

<script setup>
import { defineProps, defineEmits, watch, ref } from 'vue';

defineOptions({ name: 'ToolBar' });

const props = defineProps({
  modelValue: String,
  searchPlaceholder: { type: String, default: 'Search...' },
  debounceMs: { type: Number, default: 300 },
  showViewToggle: { type: Boolean, default: false },
  currentView: { type: String, default: 'grid' }
});

const emit = defineEmits(['update:modelValue', 'view-change']);
const searchInput = ref(props.modelValue || '');

let debounceTimeout = null;

// Handle input with optional debouncing
const handleInput = () => {
  const val = searchInput.value;

  // If debounce is 0, emit immediately (for tests or when debounce is disabled)
  if (props.debounceMs === 0) {
    return emit('update:modelValue', val);
  }

  // Otherwise, debounce the emit
  if (debounceTimeout) {
    clearTimeout(debounceTimeout);
  }

  debounceTimeout = setTimeout(() => emit('update:modelValue', val), props.debounceMs);
};

// Handle view mode change
const handleViewChange = mode => emit('view-change', mode);

// Watch for external changes to modelValue
watch(
  () => props.modelValue,
  val => {
    if (searchInput.value !== val) {
      searchInput.value = val;
    }
  }
);
</script>
