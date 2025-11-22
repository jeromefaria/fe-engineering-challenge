<template>
  <section>
    <ToolBar
      v-model="searchTerm"
      searchPlaceholder="Filter by name…"
      :showViewToggle="true"
      :currentView="viewMode"
      @view-change="handleViewChange"
    >
      <select v-model="filterType" class="toolbar-select" data-test="filter-type">
        <option value="">All types</option>
        <option v-for="t in allTypes" :key="t" :value="t">{{ t }}</option>
      </select>
      <select v-model="sortKey" class="toolbar-select" data-test="sort-key">
        <option value="name">Name</option>
        <option value="height">Height</option>
        <option value="weight">Weight</option>
        <option value="caughtAt">Caught At</option>
      </select>
      <select v-model="sortOrder" class="toolbar-select" data-test="sort-order">
        <option value="asc">Asc</option>
        <option value="desc">Desc</option>
      </select>
    </ToolBar>
    <div v-if="error" class="error-message">{{ error }}</div>
    <div v-else-if="filteredAndSortedPokemon.length === 0" class="empty">No Pokémon found.</div>
    <template v-else>
      <div v-if="viewMode === 'grid'" class="cards">
        <PokemonCard
          v-for="pokemon in filteredAndSortedPokemon"
          :key="pokemon.id"
          :pokemon="pokemon"
          :isCaught="!!caughtPokemon[pokemon.name]"
          @catch="store.catchPokemon"
          @release="store.uncatchPokemon"
        />
      </div>
      <PokemonTable
        v-else
        :pokemonList="filteredAndSortedPokemon"
        :caughtPokemonMap="caughtPokemon"
        @catch="store.catchPokemon"
        @release="store.uncatchPokemon"
        data-test="pokemon-table"
      />
    </template>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import ToolBar from '@/components/ToolBar.vue';
import PokemonCard from '@/components/PokemonCard.vue';
import PokemonTable from '@/components/PokemonTable.vue';
import { usePokedexStore } from '@/stores/pokedex.store';

const store = usePokedexStore();
const error = ref('');
const searchTerm = ref('');
const filterType = ref('');
const sortKey = ref('name');
const sortOrder = ref('asc');
const viewMode = computed(() => store.viewMode);
const allPokemon = computed(() => store.allPokemon || []);
const caughtPokemon = computed(() => store.caughtPokemon || {});
const allTypes = computed(() =>
  Array.from(new Set(allPokemon.value.flatMap(p => p.types?.map(t => t.type.name) ?? [])))
);

function handleViewChange(mode) {
  store.setViewMode(mode);
}

const filteredAndSortedPokemon = computed(() => {
  let list = allPokemon.value;
  if (searchTerm.value) {
    const term = searchTerm.value.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(term));
  }
  if (filterType.value) {
    list = list.filter(p => p.types && p.types.some(t => t.type.name === filterType.value));
  }
  if (sortKey.value === 'name') {
    list = list
      .slice()
      .sort((a, b) =>
        sortOrder.value === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
  } else if (sortKey.value === 'height') {
    list = list
      .slice()
      .sort((a, b) => (sortOrder.value === 'asc' ? a.height - b.height : b.height - a.height));
  } else if (sortKey.value === 'weight') {
    list = list
      .slice()
      .sort((a, b) => (sortOrder.value === 'asc' ? a.weight - b.weight : b.weight - a.weight));
  } else if (sortKey.value === 'caughtAt') {
    list = list.slice().sort((a, b) => {
      const aDate = a.caughtAt ? new Date(a.caughtAt).getTime() : 0;
      const bDate = b.caughtAt ? new Date(b.caughtAt).getTime() : 0;
      return sortOrder.value === 'asc' ? aDate - bDate : bDate - aDate;
    });
  }
  return list;
});
</script>
