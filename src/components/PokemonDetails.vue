<template>
  <div class="pokemon-details">
    <div>Height: {{ pokemon.height }}</div>
    <div>Weight: {{ pokemon.weight }}</div>
    <div>HP: {{ getStat('hp') }}</div>
    <div>Attack: {{ getStat('attack') }}</div>
    <div>Defense: {{ getStat('defense') }}</div>
    <div>Special Attack: {{ getStat('special-attack') }}</div>
    <div>Special Defense: {{ getStat('special-defense') }}</div>
    <div>Speed: {{ getStat('speed') }}</div>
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
.pokemon-details {
  font-size: 0.9rem;
  color: #444;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.2rem 1rem;
  margin-top: 0.5rem;
}
</style>
