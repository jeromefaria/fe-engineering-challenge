import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { usePokedexStore } from './pokedex.store';
import * as api from '@/api/pokemon.api';

vi.mock('@/api/pokemon.api', () => ({
  fetchPokemonList: vi.fn(),
  fetchPokemonDetails: vi.fn(),
  retryWithBackoff: vi.fn(fn => fn())
}));

const createLocalStorageMock = () => {
  let store = {};
  return {
    getItem: vi.fn(key => store[key] ?? null),
    setItem: vi.fn((key, value) => {
      store[key] = value;
    }),
    removeItem: vi.fn(key => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key]);
    }),
    _store: store
  };
};

const createMockPokemonDetails = (overrides = {}) => ({
  id: 1,
  name: 'bulbasaur',
  sprites: { front_default: 'sprite-url' },
  types: [{ type: { name: 'grass' } }],
  height: 7,
  weight: 69,
  stats: [
    { stat: { name: 'hp' }, base_stat: 45 },
    { stat: { name: 'attack' }, base_stat: 49 },
    { stat: { name: 'defense' }, base_stat: 49 },
    { stat: { name: 'special-attack' }, base_stat: 65 },
    { stat: { name: 'special-defense' }, base_stat: 65 },
    { stat: { name: 'speed' }, base_stat: 45 }
  ],
  ...overrides
});

describe('pokedex store - Pokedex State Management', () => {
  let store;
  let localStorageMock;

  beforeEach(() => {
    setActivePinia(createPinia());
    store = usePokedexStore();
    api.fetchPokemonList.mockReset();
    api.fetchPokemonDetails.mockReset();
    localStorageMock = createLocalStorageMock();
    vi.stubGlobal('localStorage', localStorageMock);
    localStorage.clear();
  });

  describe('fetchAllPokemon', () => {
    it('should fetch pokemon from API and persist to localStorage', async () => {
      api.fetchPokemonList.mockResolvedValueOnce([
        { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
        { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' }
      ]);
      api.fetchPokemonDetails.mockImplementation(name => {
        const detailsMap = {
          bulbasaur: createMockPokemonDetails({ id: 1, name: 'bulbasaur' }),
          ivysaur: createMockPokemonDetails({ id: 2, name: 'ivysaur', height: 10, weight: 130 })
        };
        return Promise.resolve(detailsMap[name]);
      });

      await store.fetchAllPokemon();

      expect(store.allPokemon).toHaveLength(2);
      expect(store.allPokemon[0].name).toBe('bulbasaur');
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'mypokedex-all',
        expect.stringContaining('bulbasaur')
      );
      expect(localStorage.getItem('mypokedex-all')).not.toBeNull();
    });

    it('should load pokemon from localStorage cache when available', async () => {
      const cachedList = [createMockPokemonDetails({ id: 99, name: 'cachedpoke' })];
      localStorage.setItem('mypokedex-all', JSON.stringify(cachedList));

      await store.fetchAllPokemon();

      expect(store.allPokemon[0].name).toBe('cachedpoke');
      expect(api.fetchPokemonList).not.toHaveBeenCalled();
    });

    it('should fetch from API when localStorage is empty', async () => {
      localStorage.clear();
      expect(localStorage.getItem('mypokedex-all')).toBeNull();

      api.fetchPokemonList.mockResolvedValueOnce([
        { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
        { name: 'charmander', url: 'https://pokeapi.co/api/v2/pokemon/4/' }
      ]);
      api.fetchPokemonDetails.mockImplementation(name => {
        const detailsMap = {
          pikachu: createMockPokemonDetails({ id: 25, name: 'pikachu' }),
          charmander: createMockPokemonDetails({
            id: 4,
            name: 'charmander',
            types: [{ type: { name: 'fire' } }]
          })
        };
        return Promise.resolve(detailsMap[name]);
      });

      await store.fetchAllPokemon();

      expect(api.fetchPokemonList).toHaveBeenCalled();
      expect(api.fetchPokemonDetails).toHaveBeenCalledWith('pikachu');
      expect(api.fetchPokemonDetails).toHaveBeenCalledWith('charmander');
      expect(store.allPokemon).toHaveLength(2);
      expect(store.allPokemon[0].name).toBe('pikachu');
      expect(store.allPokemon[1].name).toBe('charmander');
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'mypokedex-all',
        expect.stringContaining('pikachu')
      );
    });

    it('should force refresh from API when forceRefresh is true even if cache exists', async () => {
      const cachedList = [createMockPokemonDetails({ id: 99, name: 'cachedpoke' })];
      localStorage.setItem('mypokedex-all', JSON.stringify(cachedList));

      api.fetchPokemonList.mockResolvedValueOnce([
        { name: 'mewtwo', url: 'https://pokeapi.co/api/v2/pokemon/150/' }
      ]);
      api.fetchPokemonDetails.mockResolvedValueOnce(
        createMockPokemonDetails({ id: 150, name: 'mewtwo' })
      );

      await store.fetchAllPokemon(true);

      expect(api.fetchPokemonList).toHaveBeenCalled();
      expect(store.allPokemon).toHaveLength(1);
      expect(store.allPokemon[0].name).toBe('mewtwo');
    });
  });

  describe('catchPokemon', () => {
    it('should fetch pokemon details and save to caughtPokemon with timestamp', async () => {
      api.fetchPokemonDetails.mockResolvedValue(createMockPokemonDetails());

      await store.catchPokemon({ name: 'bulbasaur' });

      expect(store.caughtPokemon.bulbasaur.name).toBe('bulbasaur');
      expect(store.caughtPokemon.bulbasaur.caughtAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(localStorage.setItem).toHaveBeenCalledWith(
        'mypokedex-caught',
        expect.stringContaining('bulbasaur')
      );
    });
  });

  describe('uncatchPokemon', () => {
    it('should remove pokemon from caught list and update localStorage', () => {
      store.caughtPokemon = {
        bulbasaur: { name: 'bulbasaur', notes: '', caughtAt: '2025-11-22T12:00:00.000Z' }
      };

      store.uncatchPokemon('bulbasaur');

      expect(store.caughtPokemon.bulbasaur).toBeUndefined();
      expect(localStorage.setItem).toHaveBeenCalledWith('mypokedex-caught', JSON.stringify({}));
    });
  });

  describe('updateNotes', () => {
    it('should update pokemon notes and persist to localStorage', () => {
      vi.useFakeTimers();
      store.caughtPokemon = {
        bulbasaur: { name: 'bulbasaur', notes: '', caughtAt: '2025-11-22T12:00:00.000Z' }
      };

      store.updateNotes('bulbasaur', 'My starter Pokémon');

      expect(store.caughtPokemon.bulbasaur.notes).toBe('My starter Pokémon');

      vi.advanceTimersByTime(500);

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'mypokedex-caught',
        expect.stringContaining('My starter Pokémon')
      );

      vi.useRealTimers();
    });
  });

  describe('View Mode', () => {
    it('should initialize with grid as default view mode', () => {
      expect(store.viewMode).toBe('grid');
    });

    it('should update view mode to table', () => {
      store.setViewMode('table');
      expect(store.viewMode).toBe('table');
    });

    it('should toggle between grid and table view modes', () => {
      store.setViewMode('table');
      expect(store.viewMode).toBe('table');

      store.setViewMode('grid');
      expect(store.viewMode).toBe('grid');
    });

    it('should persist view mode to localStorage', () => {
      store.setViewMode('table');
      expect(localStorage.setItem).toHaveBeenCalledWith('mypokedex-view-mode', 'table');
    });

    it('should load persisted view mode from localStorage on initialization', () => {
      localStorage.setItem('mypokedex-view-mode', 'table');
      const newPinia = createPinia();
      setActivePinia(newPinia);
      const newStore = usePokedexStore();

      expect(newStore.viewMode).toBe('table');
    });

    it('should default to grid when localStorage is empty', () => {
      localStorage.clear();
      const newPinia = createPinia();
      setActivePinia(newPinia);
      const newStore = usePokedexStore();

      expect(newStore.viewMode).toBe('grid');
    });
  });
});
