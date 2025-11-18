import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { usePokedexStore } from './pokedex.store';

// Mock API functions
vi.mock('@/api/pokemon.api.js', () => {
  return {
    fetchPokemonList: vi.fn(() =>
      Promise.resolve([{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }])
    ),
    fetchPokemonDetails: vi.fn(name =>
      Promise.resolve({
        id: 1,
        name,
        sprites: { front_default: 'sprite-url' }
      })
    )
  };
});

describe('pokedex.store', () => {
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    store = usePokedexStore();
  });

  it('initializes with empty state', () => {
    expect(store.allPokemon).toEqual([]);
    expect(store.caughtPokemon).toEqual({});
    expect(store.loading).toBe(false);
    expect(store.error).toBe(null);
  });

  it('fetches Pokémon list successfully', async () => {
    await store.fetchAllPokemon();

    expect(store.allPokemon).toHaveLength(1);
    expect(store.allPokemon[0].name).toBe('bulbasaur');
    expect(store.loading).toBe(false);
    expect(store.error).toBe(null);
  });

  it('handles fetch list failure', async () => {
    const { fetchPokemonList } = await import('@/api/pokemon.api.js');
    fetchPokemonList.mockRejectedValueOnce(new Error('API failure'));

    await store.fetchAllPokemon();

    expect(store.allPokemon).toEqual([]);
    expect(store.loading).toBe(false);
    expect(store.error).toBe('API failure');
  });

  it('catches Pokémon and saves sprite', async () => {
    await store.catchPokemon({ name: 'bulbasaur' });

    const caught = store.caughtPokemon['bulbasaur'];
    expect(caught).toBeDefined();
    expect(caught.name).toBe('bulbasaur');
    expect(caught.sprites.front_default).toBe('sprite-url');
    expect(caught.caughtAt).toBeDefined();
  });

  it('uncatches Pokémon', async () => {
    await store.catchPokemon({ name: 'bulbasaur' });

    store.uncatchPokemon('bulbasaur');
    expect(store.caughtPokemon['bulbasaur']).toBeUndefined();
  });

  it('updates notes for caught Pokémon', async () => {
    await store.catchPokemon({ name: 'bulbasaur' });

    store.updateNotes('bulbasaur', 'My starter Pokémon');
    expect(store.caughtPokemon['bulbasaur'].notes).toBe('My starter Pokémon');
  });
});
