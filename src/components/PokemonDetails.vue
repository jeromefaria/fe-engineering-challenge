<template>
  <div class="pokemon-details-list">
    <div><span class="detail-label">Height:</span> {{ pokemon.height }}</div>
    <div><span class="detail-label">Weight:</span> {{ pokemon.weight }}</div>
    <div><span class="detail-label">HP:</span> {{ getStat('hp') }}</div>
    <div><span class="detail-label">Attack:</span> {{ getStat('attack') }}</div>
    <div><span class="detail-label">Defense:</span> {{ getStat('defense') }}</div>
    <div><span class="detail-label">Sp. Atk:</span> {{ getStat('special-attack') }}</div>
    <div><span class="detail-label">Sp. Def:</span> {{ getStat('special-defense') }}</div>
    <div><span class="detail-label">Speed:</span> {{ getStat('speed') }}</div>
  </div>
</template>

<script setup>
const props = defineProps({ pokemon: { type: Object, required: true } });
function getStat(statName) {
  const stat = props.pokemon.stats?.find(s => s.stat.name === statName);
  return stat ? stat.base_stat : '-';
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
</style>
