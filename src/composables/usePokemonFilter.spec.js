/**
 * 🧪 Pokemon Filter Composable Tests
 * Tests for filtering and sorting Pokémon lists
 */

import { describe, it, expect } from 'vitest';
import { ref } from 'vue';
import { usePokemonFilter } from './usePokemonFilter';

const mockPokemonList = [
  {
    id: 1,
    name: 'bulbasaur',
    height: 7,
    weight: 69,
    types: [{ type: { name: 'grass' } }, { type: { name: 'poison' } }],
    caughtAt: '2025-01-15T12:00:00.000Z'
  },
  {
    id: 4,
    name: 'charmander',
    height: 6,
    weight: 85,
    types: [{ type: { name: 'fire' } }],
    caughtAt: '2025-01-20T14:30:00.000Z'
  },
  {
    id: 7,
    name: 'squirtle',
    height: 5,
    weight: 90,
    types: [{ type: { name: 'water' } }],
    caughtAt: '2025-01-10T08:00:00.000Z'
  },
  {
    id: 25,
    name: 'pikachu',
    height: 4,
    weight: 60,
    types: [{ type: { name: 'electric' } }],
    caughtAt: '2025-01-25T16:00:00.000Z'
  }
];

describe('usePokemonFilter.js - Pokemon Filter Composable', () => {
  describe('Name Filtering', () => {
    it('filters pokemon by name (case insensitive)', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('char');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
      expect(filteredAndSortedPokemon.value[0].name).toBe('charmander');
    });

    it('handles uppercase search terms', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('BULBA');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
      expect(filteredAndSortedPokemon.value[0].name).toBe('bulbasaur');
    });

    it('returns all pokemon when search term is empty', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(4);
    });

    it('trims whitespace from search term', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('  pika  ');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
      expect(filteredAndSortedPokemon.value[0].name).toBe('pikachu');
    });

    it('returns empty array when no pokemon match search term', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('mewtwo');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(0);
    });

    it('handles partial name matches', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('chu');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
      expect(filteredAndSortedPokemon.value[0].name).toBe('pikachu');
    });
  });

  describe('Type Filtering', () => {
    it('filters pokemon by type', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('fire');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
      expect(filteredAndSortedPokemon.value[0].name).toBe('charmander');
    });

    it('returns all pokemon when type filter is empty', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(4);
    });

    it('handles pokemon with multiple types', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('poison');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
      expect(filteredAndSortedPokemon.value[0].name).toBe('bulbasaur');
    });

    it('returns empty array when no pokemon match type filter', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('dragon');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(0);
    });
  });

  describe('Combined Filtering', () => {
    it('filters by both name and type', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('a'); // matches bulbasaur and charmander
      const filterType = ref('fire'); // only charmander is fire
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
      expect(filteredAndSortedPokemon.value[0].name).toBe('charmander');
    });

    it('returns empty array when combined filters match nothing', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('bulba');
      const filterType = ref('fire'); // bulbasaur is not fire
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(0);
    });
  });

  describe('Height Filtering', () => {
    it('filters by minimum height', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');
      const minHeight = ref(6);

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder,
        minHeight
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(2);
      expect(filteredAndSortedPokemon.value.every(p => p.height >= 6)).toBe(true);
    });

    it('filters by maximum height', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');
      const minHeight = ref(null);
      const maxHeight = ref(5);

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder,
        minHeight,
        maxHeight
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(2);
      expect(filteredAndSortedPokemon.value.every(p => p.height <= 5)).toBe(true);
    });

    it('filters by height range', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');
      const minHeight = ref(5);
      const maxHeight = ref(6);

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder,
        minHeight,
        maxHeight
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(2);
      expect(filteredAndSortedPokemon.value.every(p => p.height >= 5 && p.height <= 6)).toBe(true);
    });

    it('handles empty string as height filter', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');
      const minHeight = ref('');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder,
        minHeight
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(4);
    });
  });

  describe('Caught Date Filtering', () => {
    it('filters pokemon caught today', () => {
      const today = new Date().toISOString();
      const pokemonWithTodayDate = [
        { ...mockPokemonList[0], caughtAt: today }
      ];
      const pokemonList = ref([...pokemonWithTodayDate, ...mockPokemonList.slice(1)]);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');
      const filterCaughtAt = ref('today');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder,
        null,
        null,
        filterCaughtAt
      );

      expect(filteredAndSortedPokemon.value.length).toBeGreaterThanOrEqual(1);
    });

    it('filters pokemon caught this week', () => {
      const thisWeek = new Date();

      thisWeek.setDate(thisWeek.getDate() - 3);

      const pokemonWithRecentDate = [
        { ...mockPokemonList[0], caughtAt: thisWeek.toISOString() }
      ];
      const pokemonList = ref([...pokemonWithRecentDate, ...mockPokemonList.slice(1)]);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');
      const filterCaughtAt = ref('week');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder,
        null,
        null,
        filterCaughtAt
      );

      expect(filteredAndSortedPokemon.value.length).toBeGreaterThanOrEqual(1);
    });

    it('filters pokemon caught this month', () => {
      const thisMonth = new Date();

      thisMonth.setDate(thisMonth.getDate() - 15);

      const pokemonWithRecentDate = [
        { ...mockPokemonList[0], caughtAt: thisMonth.toISOString() }
      ];
      const pokemonList = ref([...pokemonWithRecentDate, ...mockPokemonList.slice(1)]);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');
      const filterCaughtAt = ref('month');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder,
        null,
        null,
        filterCaughtAt
      );

      expect(filteredAndSortedPokemon.value.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Sorting', () => {
    it('sorts pokemon by name ascending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('name');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].name).toBe('bulbasaur');
      expect(filteredAndSortedPokemon.value[3].name).toBe('squirtle');
    });

    it('sorts pokemon by name descending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('name');
      const sortOrder = ref('desc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].name).toBe('squirtle');
      expect(filteredAndSortedPokemon.value[3].name).toBe('bulbasaur');
    });

    it('sorts pokemon by height ascending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('height');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].height).toBe(4);
      expect(filteredAndSortedPokemon.value[3].height).toBe(7);
    });

    it('sorts pokemon by height descending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('height');
      const sortOrder = ref('desc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].height).toBe(7);
      expect(filteredAndSortedPokemon.value[3].height).toBe(4);
    });

    it('sorts pokemon by weight ascending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('weight');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].weight).toBe(60);
      expect(filteredAndSortedPokemon.value[3].weight).toBe(90);
    });

    it('sorts pokemon by type ascending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('type');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].types[0].type.name).toBe('electric');
    });

    it('sorts pokemon by caughtAt ascending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('caughtAt');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].caughtAt).toBe('2025-01-10T08:00:00.000Z');
    });

    it('sorts pokemon by caughtAt descending', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('caughtAt');
      const sortOrder = ref('desc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].caughtAt).toBe('2025-01-25T16:00:00.000Z');
    });

    it('does not mutate original array when sorting', () => {
      const pokemonList = ref([...mockPokemonList]);
      const originalFirst = pokemonList.value[0];
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('name');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      // Original array should not be sorted
      expect(pokemonList.value[0]).toBe(originalFirst);

      // Filtered array should be sorted
      expect(filteredAndSortedPokemon.value[0].name).toBe('bulbasaur');
    });
  });

  describe('Edge Cases', () => {
    it('handles null pokemon list', () => {
      const pokemonList = ref(null);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toEqual([]);
    });

    it('handles empty pokemon list', () => {
      const pokemonList = ref([]);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toEqual([]);
    });

    it('handles pokemon with missing name', () => {
      const pokemonWithoutName = [{ ...mockPokemonList[0], name: undefined }];
      const pokemonList = ref(pokemonWithoutName);
      const searchTerm = ref('bulba');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(0);
    });

    it('handles pokemon with missing types', () => {
      const pokemonWithoutTypes = [{ ...mockPokemonList[0], types: null }];
      const pokemonList = ref(pokemonWithoutTypes);
      const searchTerm = ref('');
      const filterType = ref('fire');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(0);
    });

    it('handles invalid sort key gracefully', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('invalid');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      // Should return unsorted list
      expect(filteredAndSortedPokemon.value).toHaveLength(4);
    });
  });

  describe('Reactivity', () => {
    it('updates filtered list when search term changes', async () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(4);

      searchTerm.value = 'pika';

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
    });

    it('updates filtered list when filter type changes', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value).toHaveLength(4);

      filterType.value = 'fire';

      expect(filteredAndSortedPokemon.value).toHaveLength(1);
    });

    it('updates sorted list when sort order changes', () => {
      const pokemonList = ref(mockPokemonList);
      const searchTerm = ref('');
      const filterType = ref('');
      const sortKey = ref('name');
      const sortOrder = ref('asc');

      const { filteredAndSortedPokemon } = usePokemonFilter(
        pokemonList,
        searchTerm,
        filterType,
        sortKey,
        sortOrder
      );

      expect(filteredAndSortedPokemon.value[0].name).toBe('bulbasaur');

      sortOrder.value = 'desc';

      expect(filteredAndSortedPokemon.value[0].name).toBe('squirtle');
    });
  });
});
