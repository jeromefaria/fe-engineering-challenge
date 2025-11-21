<template>
  <div class="toolbar" v-bind="$attrs">
    <input
      v-model="searchInput"
      class="toolbar-input search-input"
      :placeholder="searchPlaceholder"
      data-test="search-input"
    />
    <slot />
  </div>
</template>

<script setup>
import { defineProps, defineEmits, watch, ref } from 'vue';

defineOptions({ name: 'ToolBar' });

const props = defineProps({
  modelValue: String,
  searchPlaceholder: { type: String, default: 'Search...' }
});
const emit = defineEmits(['update:modelValue']);
const searchInput = ref(props.modelValue || '');

watch(searchInput, val => emit('update:modelValue', val));
watch(
  () => props.modelValue,
  val => {
    searchInput.value = val;
  }
);
</script>
