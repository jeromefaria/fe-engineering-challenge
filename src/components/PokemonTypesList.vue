<template>
  <span v-if="!types || types.length === 0">
    <slot name="empty">Unknown</slot>
  </span>
  <span v-else>
    <span v-for="(typeObj, idx) in types" :key="typeObj.type.name" :class="badgeClass">
      {{ typeObj.type.name }}<span v-if="idx !== types.length - 1">, </span>
    </span>
  </span>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  types: {
    type: Array,
    required: true,
    validator: value => {
      return value.every(item => item && item.type && typeof item.type.name === 'string');
    }
  },
  variant: {
    type: String,
    default: 'plain',
    validator: value => ['plain', 'badge'].includes(value)
  }
});

const badgeClass = computed(() => (props.variant === 'badge' ? 'type-badge' : ''));
</script>
