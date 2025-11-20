<template>
  <section>
    <div class="filters toolbar">
      <input
        v-model="searchTerm"
        type="text"
        placeholder="Search Pokémon by name..."
        class="search-input"
      />

      <label>
        Filter by type:
        <select v-model="selectedType" class="type-filter" data-test="filter-type">
          <option value="">All Types</option>
          <option v-for="type in allTypes" :key="type" :value="type">
            {{ type }}
          </option>
        </select>
      </label>

      <label>
        Sort by stat:
        <select v-model="sortKey" class="sort-select" data-test="sort-stat">
          <option value="">(none)</option>
          <option value="id">ID</option>
          <option value="name">Name</option>
          <option value="hp">hp</option>
          <option value="attack">attack</option>
          <option value="defense">defense</option>
          <option value="special-attack">special-attack</option>
          <option value="special-defense">special-defense</option>
          <option value="speed">speed</option>
          <option value="caughtAt">Caught Timestamp</option>
        </select>
      </label>
    </div>

    <div v-if="loading" class="loading spinner">Loading Pokémon...</div>
    <div v-else>
      <div v-if="error" class="error">{{ error }}</div>
      <div v-if="!error && filteredPokemon.length === 0" class="empty">No Pokémon found.</div>
      <div class="grid pokemon-list" v-if="filteredPokemon.length > 0">
        <PokemonCard
          v-for="pokemon in filteredPokemon"
          :key="pokemon.name"
          :pokemon="pokemon"
          :isCaught="store.isCaught(pokemon.name)"
          @toggle-catch="toggleCatch"
          @click="openDetails(pokemon)"
        >
        </PokemonCard>
      </div>
      <PokemonDetails v-if="detailsOpen" :pokemon="selectedPokemon" @close="closeDetails" />
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import PokemonCard from '@/components/PokemonCard.vue';
import PokemonDetails from '@/components/PokemonDetails.vue';
import { fetchAllTypes } from '@/api/pokemon.api';

const store = usePokedexStore();
const loading = computed(() => store.loading);
const error = computed(() => store.error);

const searchTerm = ref('');
const selectedType = ref('');
const sortKey = ref('');
const allTypes = ref([]);
const detailsOpen = ref(false);
const selectedPokemon = ref(null);

onMounted(async () => {
  if (!store.allPokemon.length) await store.fetchAllPokemon();
  allTypes.value = await fetchAllTypes();
});

function getStat(pokemon, statName) {
  const stat = pokemon.stats?.find(s => s.stat.name === statName);
  return stat ? stat.base_stat : 0;
}

const filteredPokemon = computed(() => {
  let filtered = store.allPokemon;

  if (searchTerm.value.trim()) {
    const search = searchTerm.value.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(search));
  }

  if (selectedType.value) {
    filtered = filtered.filter(
      p => p.types && p.types.some(t => t.type.name === selectedType.value)
    );
  }

  // Sorting is consistent with spec/test logic
  if (sortKey.value === 'name') {
    filtered = filtered.slice().sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortKey.value === 'id') {
    filtered = filtered.slice().sort((a, b) => a.id - b.id);
  } else if (
    ['hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed'].includes(
      sortKey.value
    )
  ) {
    filtered = filtered
      .slice()
      .sort((a, b) => getStat(b, sortKey.value) - getStat(a, sortKey.value));
  } else if (sortKey.value === 'caughtAt') {
    filtered = filtered.slice().sort((a, b) => {
      const aDate = a.caughtAt || '';
      const bDate = b.caughtAt || '';
      return bDate.localeCompare(aDate);
    });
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

function openDetails(pokemon) {
  selectedPokemon.value = pokemon;
  detailsOpen.value = true;
}

function closeDetails() {
  detailsOpen.value = false;
  selectedPokemon.value = null;
}
</script>

<style scoped>
.filters,
.toolbar {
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
.grid,
.pokemon-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
}
.spinner {
  font-style: italic;
}
.error {
  color: red;
  font-weight: bold;
}
</style>
