import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { usePokedexStore } from './pokedex.store';
import * as api from '@/api/pokemon.api';

vi.mock('@/api/pokemon.api', () => ({
  fetchPokemonList: vi.fn(),
  fetchPokemonDetails: vi.fn(),
  retryWithBackoff: vi.fn(fn => fn())
}));

function setupLocalStorageMock() {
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
}

describe('pokedex store', () => {
  let store;
  let localStorageMock;

  beforeEach(() => {
    setActivePinia(createPinia());
    store = usePokedexStore();
    api.fetchPokemonList.mockReset();
    api.fetchPokemonDetails.mockReset();
    localStorageMock = setupLocalStorageMock();
    vi.stubGlobal('localStorage', localStorageMock);
    localStorage.clear();
  });

  it('fetchAllPokemon success and persists allPokemon to localStorage', async () => {
    api.fetchPokemonList.mockResolvedValueOnce([
      { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
      { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' }
    ]);
    api.fetchPokemonDetails.mockImplementation(name => {
      const detailsMap = {
        bulbasaur: {
          id: 1,
          name: 'bulbasaur',
          sprites: { front_default: 'sprite-url-1' },
          types: [{ type: { name: 'grass' } }],
          height: 7,
          weight: 69,
          stats: []
        },
        ivysaur: {
          id: 2,
          name: 'ivysaur',
          sprites: { front_default: 'sprite-url-2' },
          types: [{ type: { name: 'grass' } }],
          height: 10,
          weight: 130,
          stats: []
        }
      };
      return Promise.resolve(detailsMap[name]);
    });
    await store.fetchAllPokemon();
    expect(store.allPokemon.length).toBe(2);
    expect(store.allPokemon[0].name).toBe('bulbasaur');
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'mypokedex-all',
      expect.stringContaining('bulbasaur')
    );
    expect(localStorage.getItem('mypokedex-all')).not.toBeNull();
  });

  it('loads allPokemon from localStorage cache', async () => {
    const cachedList = [
      { id: 99, name: 'cachedpoke', sprites: {}, types: [], height: 1, weight: 1, stats: [] }
    ];
    localStorage.setItem('mypokedex-all', JSON.stringify(cachedList));
    await store.fetchAllPokemon();
    expect(store.allPokemon[0].name).toBe('cachedpoke');
    expect(api.fetchPokemonList).not.toHaveBeenCalled();
  });

  it('catchPokemon saves to caughtPokemon and localStorage with caughtAt timestamp', async () => {
    api.fetchPokemonDetails.mockResolvedValue({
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
      ]
    });
    await store.catchPokemon({ name: 'bulbasaur' });
    expect(store.caughtPokemon.bulbasaur.name).toBe('bulbasaur');
    expect(store.caughtPokemon.bulbasaur.caughtAt).toMatch(/^\d{4}-\d{2}-\d{2}T/); // ISO format test
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'mypokedex-caught',
      expect.stringContaining('bulbasaur')
    );
  });

  it('uncatchPokemon removes Pokémon from caught list and updates localStorage', () => {
    store.caughtPokemon = {
      bulbasaur: { name: 'bulbasaur', notes: '', caughtAt: '2025-11-22T12:00:00.000Z' }
    };
    store.uncatchPokemon('bulbasaur');
    expect(store.caughtPokemon.bulbasaur).toBeUndefined();
    expect(localStorage.setItem).toHaveBeenCalledWith('mypokedex-caught', JSON.stringify({}));
  });

  it('updateNotes updates notes on caught Pokémon and localStorage', () => {
    store.caughtPokemon = {
      bulbasaur: { name: 'bulbasaur', notes: '', caughtAt: '2025-11-22T12:00:00.000Z' }
    };
    store.updateNotes('bulbasaur', 'My starter Pokémon');
    expect(store.caughtPokemon.bulbasaur.notes).toBe('My starter Pokémon');
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'mypokedex-caught',
      expect.stringContaining('My starter Pokémon')
    );
  });

  describe('View Mode', () => {
    it('initializes with grid as default view mode', () => {
      expect(store.viewMode).toBe('grid');
    });

    it('setViewMode updates view mode to table', () => {
      store.setViewMode('table');
      expect(store.viewMode).toBe('table');
    });

    it('setViewMode updates view mode to grid', () => {
      store.setViewMode('table');
      store.setViewMode('grid');
      expect(store.viewMode).toBe('grid');
    });

    it('setViewMode persists to localStorage', () => {
      store.setViewMode('table');
      expect(localStorage.setItem).toHaveBeenCalledWith('mypokedex-view-mode', 'table');
    });

    it('loads view mode from localStorage on init', () => {
      localStorage.setItem('mypokedex-view-mode', 'table');
      const newPinia = createPinia();
      setActivePinia(newPinia);
      const newStore = usePokedexStore();
      expect(newStore.viewMode).toBe('table');
    });

    it('defaults to grid when localStorage has no view mode', () => {
      localStorage.clear();
      const newPinia = createPinia();
      setActivePinia(newPinia);
      const newStore = usePokedexStore();
      expect(newStore.viewMode).toBe('grid');
    });
  });
});
