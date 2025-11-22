<template>
  <div class="toolbar" v-bind="$attrs">
    <input
      v-model="searchInput"
      class="toolbar-input search-input"
      :placeholder="searchPlaceholder"
      :aria-label="searchPlaceholder"
      data-test="search-input"
      @input="handleInput"
    />
    <slot />
  </div>
</template>

<script setup>
import { defineProps, defineEmits, watch, ref } from 'vue';

defineOptions({ name: 'ToolBar' });

const props = defineProps({
  modelValue: String,
  searchPlaceholder: { type: String, default: 'Search...' },
  debounceMs: { type: Number, default: 300 }
});

const emit = defineEmits(['update:modelValue']);

const searchInput = ref(props.modelValue || '');
let debounceTimeout = null;

// Handle input with optional debouncing
function handleInput() {
  const val = searchInput.value;

  // If debounce is 0, emit immediately (for tests or when debounce is disabled)
  if (props.debounceMs === 0) {
    emit('update:modelValue', val);
    return;
  }

  // Otherwise, debounce the emit
  if (debounceTimeout) {
    clearTimeout(debounceTimeout);
  }

  debounceTimeout = setTimeout(() => {
    emit('update:modelValue', val);
  }, props.debounceMs);
}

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
