/**
 * Pokémon Filtering and Sorting Composable
 * Reusable logic for filtering and sorting Pokémon lists
 *
 * @module composables/usePokemonFilter
 */

import { computed } from 'vue';

const DATE_FILTERS = {
  today: () => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  },
  week: () => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    return date;
  },
  month: () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date;
  }
};

const filterByName = (list, searchTerm) => {
  const normalizedSearch = searchTerm?.trim().toLowerCase();
  if (!normalizedSearch) return list;
  return list.filter(
    ({ name }) => typeof name === 'string' && name.toLowerCase().includes(normalizedSearch)
  );
};

const filterByType = (list, type) => {
  if (!type) return list;
  return list.filter(
    ({ types }) => Array.isArray(types) && types.some(typeObj => typeObj?.type?.name === type)
  );
};

const filterByCaughtDate = (list, filterPreset) => {
  if (!filterPreset || !DATE_FILTERS[filterPreset]) return list;
  const filterDate = DATE_FILTERS[filterPreset]();
  return list.filter(({ caughtAt }) => caughtAt && new Date(caughtAt) >= filterDate);
};

const SORT_FUNCTIONS = {
  name: (a, b, order) =>
    order === 'asc'
      ? (a.name || '').localeCompare(b.name || '')
      : (b.name || '').localeCompare(a.name || ''),
  height: (a, b, order) => (order === 'asc' ? a.height - b.height : b.height - a.height),
  weight: (a, b, order) => (order === 'asc' ? a.weight - b.weight : b.weight - a.weight),
  type: (a, b, order) => {
    const aType = a.types?.[0]?.type?.name ?? '';
    const bType = b.types?.[0]?.type?.name ?? '';
    return order === 'asc' ? aType.localeCompare(bType) : bType.localeCompare(aType);
  },
  caughtAt: (a, b, order) =>
    order === 'asc'
      ? (a.caughtAt || '').localeCompare(b.caughtAt || '')
      : (b.caughtAt || '').localeCompare(a.caughtAt || '')
};

/**
 * Composable for filtering and sorting Pokémon
 * @returns {Object} Filtered and sorted list
 */
export const usePokemonFilter = (
  pokemonList,
  searchTerm,
  filterType,
  sortKey,
  sortOrder,
  filterCaughtAt = null
) => {
  const filteredAndSortedPokemon = computed(() => {
    let list = pokemonList.value || [];

    // Performance optimization: Single-pass filtering instead of multiple array iterations
    const normalizedSearch = searchTerm.value?.trim().toLowerCase();
    const hasFilters = normalizedSearch || filterType.value || filterCaughtAt?.value;

    if (hasFilters) {
      list = list.filter(pokemon => {
        // Name filter
        if (normalizedSearch) {
          const name = pokemon.name;
          if (!name || !name.toLowerCase().includes(normalizedSearch)) {
            return false;
          }
        }

        // Type filter
        if (filterType.value) {
          const types = pokemon.types;
          if (
            !Array.isArray(types) ||
            !types.some(typeObj => typeObj?.type?.name === filterType.value)
          ) {
            return false;
          }
        }

        // Caught date filter
        if (filterCaughtAt?.value && DATE_FILTERS[filterCaughtAt.value]) {
          const filterDate = DATE_FILTERS[filterCaughtAt.value]();
          if (!pokemon.caughtAt || new Date(pokemon.caughtAt) < filterDate) {
            return false;
          }
        }

        return true;
      });
    }

    // Sort only if a sort function exists
    if (sortKey.value && SORT_FUNCTIONS[sortKey.value]) {
      list = [...list].sort((a, b) => SORT_FUNCTIONS[sortKey.value](a, b, sortOrder.value));
    }

    return list;
  });

  return { filteredAndSortedPokemon };
};
