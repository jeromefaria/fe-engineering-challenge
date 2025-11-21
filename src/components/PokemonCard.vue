<template>
  <div class="pokemon-card" @tab-index="0" role="group">
    <img
      :src="pokemon.sprites?.front_default || placeholderImage"
      :alt="pokemon.name"
      class="pokemon-image"
    />
    <div class="pokemon-name">{{ pokemon.name }}</div>

    <div class="pokemon-details">
      <div><span class="detail-label">Height:</span> {{ pokemon.height }}</div>
      <div><span class="detail-label">Weight:</span> {{ pokemon.weight }}</div>
      <div class="pokemon-types">
        <span class="detail-label">Types: </span>
        <span v-for="(typeObj, idx) in pokemon.types" :key="typeObj.type.name">
          {{ typeObj.type.name }}<span v-if="idx !== pokemon.types.length - 1">, </span>
        </span>
      </div>
      <ul class="stat-list" v-if="pokemon.stats && pokemon.stats.length">
        <li v-for="stat in pokemon.stats" :key="stat.stat.name">
          <span class="stat-label">{{ formatStatLabel(stat.stat.name) }}:</span>
          <span class="stat-value">{{ stat.base_stat }}</span>
        </li>
      </ul>
    </div>
    <button
      v-if="!isCaught"
      class="btn-primary"
      type="button"
      @click="$emit('catch', pokemon)"
      data-test="catch-btn"
    >
      Catch
    </button>
    <button
      v-else
      class="btn-secondary"
      type="button"
      @click="$emit('release', pokemon)"
      data-test="release-btn"
    >
      Release
    </button>
  </div>
</template>

<script setup>
import { defineProps } from 'vue';
import placeholderImage from '@/assets/placeholder.png';

const props = defineProps({
  pokemon: { type: Object, required: true },
  isCaught: { type: Boolean, default: false }
});

function formatStatLabel(label) {
  const statMap = {
    hp: 'HP',
    attack: 'Attack',
    defense: 'Defense',
    speed: 'Speed',
    'special-attack': 'Special Attack',
    'special-defense': 'Special Defense'
  };
  return statMap[label] || label.charAt(0).toUpperCase() + label.slice(1);
}
</script>
