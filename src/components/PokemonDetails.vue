<template>
  <div class="pokemon-details-list">
    <div><span class="detail-label">Height:</span> {{ pokemon.height }}</div>
    <div><span class="detail-label">Weight:</span> {{ pokemon.weight }}</div>
    <div><span class="detail-label">HP:</span> {{ statsMap.hp }}</div>
    <div><span class="detail-label">Attack:</span> {{ statsMap.attack }}</div>
    <div><span class="detail-label">Defense:</span> {{ statsMap.defense }}</div>
    <div><span class="detail-label">Sp. Atk:</span> {{ statsMap['special-attack'] }}</div>
    <div><span class="detail-label">Sp. Def:</span> {{ statsMap['special-defense'] }}</div>
    <div><span class="detail-label">Speed:</span> {{ statsMap.speed }}</div>
    <div v-if="pokemon.caughtAt" class="caught-at-detail">
      <span class="detail-label">Caught At:</span>
      {{ formatDate(pokemon.caughtAt) }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  pokemon: { type: Object, required: true }
});

// Precompute all stats once instead of running find() multiple times in template
const statsMap = computed(() => {
  const map = {
    hp: '-',
    attack: '-',
    defense: '-',
    'special-attack': '-',
    'special-defense': '-',
    speed: '-'
  };
  if (props.pokemon.stats) {
    props.pokemon.stats.forEach(stat => {
      map[stat.stat.name] = stat.base_stat;
    });
  }
  return map;
});

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
</script>

<style scoped>
.pokemon-details-list {
  font-size: 0.96rem;
  color: #444;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin-top: 0.6rem;
}
.detail-label {
  font-weight: bold;
  margin-right: 0.23em;
  text-transform: capitalize;
  color: #1676c1;
}
.caught-at-detail {
  margin-top: 0.4rem;
  font-size: 0.93em;
  color: #543;
}
</style>
