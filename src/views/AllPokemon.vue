<template>
  <section>
    <div class="filters">
      <input
        v-model="searchTerm"
        type="text"
        placeholder="Search Pokémon by name..."
        class="search-input"
      />

      <select v-model="selectedType" class="type-filter">
        <option value="">All Types</option>
        <option v-for="type in allTypes" :key="type" :value="type">
          {{ type }}
        </option>
      </select>

      <select v-model="sortKey" class="sort-select">
        <option value="id">Sort by ID</option>
        <option value="name">Sort by Name</option>
      </select>
    </div>

    <div v-if="loading" class="loading">Loading Pokémon...</div>
    <div v-if="error" class="error">Error: {{ error }}</div>
    <div v-if="!loading && !error && filteredPokemon.length === 0" class="empty">
      No Pokémon found.
    </div>

    <div class="grid" v-if="!loading && !error && filteredPokemon.length > 0">
      <PokemonCard
        v-for="pokemon in filteredPokemon"
        :key="pokemon.name"
        :pokemon="pokemon"
        :isCaught="store.isCaught(pokemon.name)"
        @toggle-catch="toggleCatch"
      />
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import PokemonCard from '@/components/common/PokemonCard.vue';
import { fetchAllTypes } from '@/api/pokemon.api';

const store = usePokedexStore();
const loading = computed(() => store.loading);
const error = computed(() => store.error);

const searchTerm = ref('');
const selectedType = ref('');
const sortKey = ref('id');
const allTypes = ref([]);

onMounted(async () => {
  if (store.allPokemon.length === 0) await store.fetchAllPokemon();
  allTypes.value = await fetchAllTypes();
});

const filteredPokemon = computed(() => {
  let filtered = store.allPokemon;

  if (searchTerm.value.trim()) {
    const search = searchTerm.value.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(search));
  }
  if (selectedType.value) {
    filtered = filtered.filter(p => p.types.some(t => t.type.name === selectedType.value));
  }
  if (sortKey.value === 'name') {
    filtered = filtered.slice().sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortKey.value === 'id') {
    filtered = filtered.slice().sort((a, b) => a.id - b.id);
  }

  return filtered;
});

function toggleCatch(pokemon) {
  if (store.isCaught(pokemon.name)) {
    store.uncatchPokemon(pokemon.name);
  } else {
    store.catchPokemon(pokemon);
  }
}
</script>

<style scoped>
.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.search-input,
.type-filter,
.sort-select {
  padding: 0.5rem;
  font-size: 1rem;
  min-width: 150px;
}
.loading,
.error,
.empty {
  text-align: center;
  margin: 2rem 0;
  font-style: italic;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
}
</style>
