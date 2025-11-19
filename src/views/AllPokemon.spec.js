import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import flushPromises from 'flush-promises';

import AllPokemon from './AllPokemon.vue';
import PokemonCard from '@/components/common/PokemonCard.vue';
import { usePokedexStore } from '@/stores/pokedex.store';

// Mock the type API used in the component
vi.mock('@/api/pokemon.api', () => ({
  fetchAllTypes: vi.fn(() => Promise.resolve(['grass', 'fire', 'water']))
}));

import { fetchAllTypes } from '@/api/pokemon.api';

const exampleAllPokemon = [
  {
    name: 'bulbasaur',
    url: 'https://pokeapi.co/api/v2/pokemon/1/',
    types: [{ type: { name: 'grass' } }],
    id: 1
  },
  {
    name: 'charmander',
    url: 'https://pokeapi.co/api/v2/pokemon/4/',
    types: [{ type: { name: 'fire' } }],
    id: 4
  },
  {
    name: 'squirtle',
    url: 'https://pokeapi.co/api/v2/pokemon/7/',
    types: [{ type: { name: 'water' } }],
    id: 7
  },
  {
    name: 'ivysaur',
    url: 'https://pokeapi.co/api/v2/pokemon/2/',
    types: [{ type: { name: 'grass' } }],
    id: 2
  }
];

describe('AllPokemon.vue with filters and sorting', () => {
  let pinia;
  let store;

  beforeEach(async () => {
    pinia = createPinia();
    setActivePinia(pinia);
    store = usePokedexStore();

    store.allPokemon = [];
    store.loading = false;
    store.error = null;
    store.caughtPokemon = { bulbasaur: { name: 'bulbasaur' } };
    store.fetchAllPokemon = vi.fn(async () => {
      store.allPokemon = exampleAllPokemon;
    });
    store.catchPokemon = vi.fn();
    store.uncatchPokemon = vi.fn();

    fetchAllTypes.mockResolvedValue(['grass', 'fire', 'water']);

    await store.fetchAllPokemon();
  });

  it('renders initial list and filters by name', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonCard }
      }
    });

    await flushPromises();

    // Initially shows all Pokémon
    let cards = wrapper.findAllComponents(PokemonCard);
    expect(cards.length).toBe(exampleAllPokemon.length);

    // Filter by name "ivy"
    const searchInput = wrapper.find('input.search-input');
    await searchInput.setValue('ivy');
    await flushPromises();

    cards = wrapper.findAllComponents(PokemonCard);
    expect(cards.length).toBe(1);
    expect(cards[0].props('pokemon').name).toBe('ivysaur');
  });

  it('filters by type', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonCard }
      }
    });

    await flushPromises();

    const typeSelect = wrapper.find('select.type-filter');
    await typeSelect.setValue('fire');
    await flushPromises();

    const cards = wrapper.findAllComponents(PokemonCard);
    expect(cards.length).toBe(1);
    expect(cards[0].props('pokemon').name).toBe('charmander');
  });

  it('shows no results message if filters exclude all', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonCard }
      }
    });

    await flushPromises();

    // Set search and type filters that produce no overlap
    await wrapper.find('input.search-input').setValue('squirtle');
    await wrapper.find('select.type-filter').setValue('fire');
    await flushPromises();

    expect(wrapper.text()).toContain('No Pokémon found.');
  });

  it('sorts Pokémon by name and by ID', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonCard }
      }
    });

    await flushPromises();

    const sortSelect = wrapper.find('select.sort-select');

    await sortSelect.setValue('name');
    await flushPromises();
    let cards = wrapper.findAllComponents(PokemonCard);
    let sortedNames = cards.map(c => c.props('pokemon').name);
    expect(sortedNames).toEqual(['bulbasaur', 'charmander', 'ivysaur', 'squirtle']);

    await sortSelect.setValue('id');
    await flushPromises();
    cards = wrapper.findAllComponents(PokemonCard);
    sortedNames = cards.map(c => c.props('pokemon').name);
    expect(sortedNames).toEqual(['bulbasaur', 'ivysaur', 'charmander', 'squirtle']);
  });

  it('calls catchPokemon and uncatchPokemon on toggle-catch events', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonCard }
      }
    });

    await flushPromises();

    const cards = wrapper.findAllComponents(PokemonCard);

    // Simulate catching uncaught Pokémon
    await cards[1].vm.$emit('toggle-catch', exampleAllPokemon[1]); // charmander
    expect(store.catchPokemon).toHaveBeenCalledWith(exampleAllPokemon[1]);

    // Mark charmander caught, then simulate releasing it
    store.caughtPokemon.charmander = { name: 'charmander' };
    await cards[1].vm.$emit('toggle-catch', exampleAllPokemon[1]);
    expect(store.uncatchPokemon).toHaveBeenCalledWith('charmander');
  });
});
