/**
 * 🔍 Pokémon Filtering and Sorting Composable
 * Reusable logic for filtering and sorting Pokémon lists
 *
 * @module composables/usePokemonFilter
 */

import { computed } from 'vue';

/**
 * 🎯 Sort functions for different Pokémon properties
 * Maps sort keys to comparison functions
 */
const SORT_FUNCTIONS = {
  name: (a, b, order) => {
    const aName = a.name || '';
    const bName = b.name || '';
    return order === 'asc' ? aName.localeCompare(bName) : bName.localeCompare(aName);
  },
  height: (a, b, order) => {
    return order === 'asc' ? a.height - b.height : b.height - a.height;
  },
  weight: (a, b, order) => {
    return order === 'asc' ? a.weight - b.weight : b.weight - a.weight;
  },
  type: (a, b, order) => {
    const aType = a.types?.[0]?.type?.name ?? '';
    const bType = b.types?.[0]?.type?.name ?? '';
    return order === 'asc' ? aType.localeCompare(bType) : bType.localeCompare(aType);
  },
  caughtAt: (a, b, order) => {
    const aTime = a.caughtAt || '';
    const bTime = b.caughtAt || '';
    return order === 'asc' ? aTime.localeCompare(bTime) : bTime.localeCompare(aTime);
  }
};

/**
 * 🔍 Composable for filtering and sorting Pokémon
 * Provides reactive filtered and sorted list based on search term, type filter, and sort options
 *
 * @param {Ref<Array>} pokemonList - Source list of Pokémon
 * @param {Ref<string>} searchTerm - Search term for filtering by name
 * @param {Ref<string>} filterType - Type to filter by
 * @param {Ref<string>} sortKey - Property to sort by (name, height, weight, type, caughtAt)
 * @param {Ref<string>} sortOrder - Sort order ('asc' or 'desc')
 * @param {Ref<number>} minHeight - Minimum height filter (optional)
 * @param {Ref<number>} maxHeight - Maximum height filter (optional)
 * @param {Ref<string>} filterCaughtAt - Caught date filter preset (optional)
 * @returns {Object} Filtered and sorted list
 * @returns {ComputedRef<Array>} return.filteredAndSortedPokemon - The filtered and sorted Pokémon list
 *
 * @example
 * // In a Vue component
 * const searchTerm = ref('')
 * const filterType = ref('')
 * const sortKey = ref('name')
 * const sortOrder = ref('asc')
 * const minHeight = ref(null)
 * const maxHeight = ref(null)
 * const allPokemon = computed(() => store.allPokemon)
 *
 * const { filteredAndSortedPokemon } = usePokemonFilter(
 *   allPokemon,
 *   searchTerm,
 *   filterType,
 *   sortKey,
 *   sortOrder,
 *   minHeight,
 *   maxHeight
 * )
 */
export const usePokemonFilter = (
  pokemonList,
  searchTerm,
  filterType,
  sortKey,
  sortOrder,
  minHeight = null,
  maxHeight = null,
  filterCaughtAt = null
) => {
  const filteredAndSortedPokemon = computed(() => {
    let list = pokemonList.value || [];

    // Filter by name (search term)
    const normalizedSearch = searchTerm.value?.trim().toLowerCase();
    if (normalizedSearch) {
      list = list.filter(
        pokemon =>
          typeof pokemon.name === 'string' && pokemon.name.toLowerCase().includes(normalizedSearch)
      );
    }

    // Filter by type
    if (filterType.value) {
      list = list.filter(
        pokemon =>
          Array.isArray(pokemon.types) &&
          pokemon.types.some(typeObj => typeObj?.type?.name === filterType.value)
      );
    }

    // Filter by height range
    if (minHeight?.value !== null && minHeight?.value !== undefined && minHeight?.value !== '') {
      list = list.filter(pokemon => pokemon.height >= Number(minHeight.value));
    }
    if (maxHeight?.value !== null && maxHeight?.value !== undefined && maxHeight?.value !== '') {
      list = list.filter(pokemon => pokemon.height <= Number(maxHeight.value));
    }

    // Filter by caught date
    if (filterCaughtAt?.value) {
      const now = new Date();
      const filterDate = new Date();

      switch (filterCaughtAt.value) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          list = list.filter(
            pokemon => pokemon.caughtAt && new Date(pokemon.caughtAt) >= filterDate
          );
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          list = list.filter(
            pokemon => pokemon.caughtAt && new Date(pokemon.caughtAt) >= filterDate
          );
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          list = list.filter(
            pokemon => pokemon.caughtAt && new Date(pokemon.caughtAt) >= filterDate
          );
          break;
      }
    }

    // Sort by selected key and order
    if (sortKey.value && SORT_FUNCTIONS[sortKey.value]) {
      // Clone array to avoid mutating original
      list = list.slice().sort((a, b) => SORT_FUNCTIONS[sortKey.value](a, b, sortOrder.value));
    }

    return list;
  });

  return { filteredAndSortedPokemon };
};
