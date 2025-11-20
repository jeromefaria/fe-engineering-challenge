import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { usePokedexStore } from './pokedex.store';
import * as api from '@/api/pokemon.api';

vi.mock('@/api/pokemon.api', () => ({
  fetchPokemonList: vi.fn(),
  fetchPokemonDetails: vi.fn()
}));

describe('pokedex store', () => {
  let store;

  beforeEach(() => {
    setActivePinia(createPinia());
    store = usePokedexStore();

    api.fetchPokemonList.mockReset();
    api.fetchPokemonDetails.mockReset();
  });

  it('fetchAllPokemon success', async () => {
    // Mock Pokémon basic list
    api.fetchPokemonList.mockResolvedValueOnce([
      { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
      { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' }
    ]);

    // Mock detailed data for each Pokémon
    api.fetchPokemonDetails.mockImplementation(name => {
      const detailsMap = {
        bulbasaur: {
          id: 1,
          name: 'bulbasaur',
          sprites: { front_default: 'sprite-url-1' },
          types: [{ type: { name: 'grass' } }],
          species: { url: '' }
        },
        ivysaur: {
          id: 2,
          name: 'ivysaur',
          sprites: { front_default: 'sprite-url-2' },
          types: [{ type: { name: 'grass' } }],
          species: { url: '' }
        }
      };
      return Promise.resolve(detailsMap[name]);
    });

    await store.fetchAllPokemon();

    expect(store.allPokemon.length).toBe(2);
    expect(store.allPokemon[0].name).toBe('bulbasaur');
    expect(store.allPokemon[0].sprites.front_default).toBe('sprite-url-1');
    expect(store.allPokemon[1].name).toBe('ivysaur');
    expect(store.allPokemon[1].sprites.front_default).toBe('sprite-url-2');
  });

  it('catchPokemon stores details correctly', async () => {
    api.fetchPokemonDetails.mockResolvedValue({
      id: 1,
      name: 'bulbasaur',
      sprites: { front_default: 'sprite-url' }, // Ensure this is defined and not null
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
      species: { url: '' }
    });

    await store.catchPokemon({ name: 'bulbasaur' });
    expect(store.caughtPokemon.bulbasaur.name).toBe('bulbasaur');
    expect(store.caughtPokemon.bulbasaur.sprites.front_default).toBe('sprite-url');
    expect(store.caughtPokemon.bulbasaur.notes).toBe('');
  });

  it('uncatchPokemon removes Pokémon from caught list', () => {
    store.caughtPokemon = {
      bulbasaur: { name: 'bulbasaur', notes: '' }
    };
    store.uncatchPokemon('bulbasaur');
    expect(store.caughtPokemon.bulbasaur).toBeUndefined();
  });

  it('updateNotes updates notes on caught Pokémon', () => {
    store.caughtPokemon = {
      bulbasaur: { name: 'bulbasaur', notes: '' }
    };
    store.updateNotes('bulbasaur', 'My starter Pokémon');
    expect(store.caughtPokemon.bulbasaur.notes).toBe('My starter Pokémon');
  });
});
