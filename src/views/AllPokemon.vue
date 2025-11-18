<template>
  <section class="all-pokemon container">
    <h1>All Pokémon</h1>
    <div v-if="loading" class="loading">Loading Pokémon...</div>
    <div v-if="error" class="error">Error: {{ error }}</div>
    <div v-if="!loading && !error" class="grid">
      <PokemonCard
        v-for="pokemon in allPokemon"
        :key="pokemon.name"
        :pokemon="pokemon"
        :isCaught="isCaught(pokemon.name)"
        @toggle-catch="toggleCatch"
      />
    </div>
  </section>
</template>

<script setup>
import { onMounted } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import PokemonCard from '@/components/common/PokemonCard.vue';

const store = usePokedexStore();

onMounted(() => {
  if (store.allPokemon.length === 0) {
    store.fetchAllPokemon();
  }
});

const { allPokemon, loading, error } = store;

function isCaught(name) {
  return store.isCaught(name);
}

function toggleCatch(pokemon) {
  if (store.isCaught(pokemon.name)) {
    store.uncatchPokemon(pokemon.name);
  } else {
    store.catchPokemon(pokemon);
  }
}
</script>

<style scoped>
.loading {
  font-style: italic;
  margin: 2rem 0;
}

.error {
  color: red;
  margin: 2rem 0;
}

.grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
}
</style>
