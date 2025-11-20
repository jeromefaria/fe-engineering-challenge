import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import flushPromises from 'flush-promises';

import AllPokemon from './AllPokemon.vue';
import PokemonCard from '@/components/PokemonCard.vue';
import PokemonDetails from '@/components/PokemonDetails.vue';
import { usePokedexStore } from '@/stores/pokedex.store';

// Mock *all* API methods that might be used
vi.mock('@/api/pokemon.api', () => ({
  fetchAllTypes: vi.fn(() => Promise.resolve(['grass', 'fire', 'water'])),
  fetchPokemonList: vi.fn(() => Promise.resolve([])),
  fetchPokemonDetails: vi.fn()
}));

import * as api from '@/api/pokemon.api';

const exampleAllPokemon = [
  {
    name: 'bulbasaur',
    url: 'https://pokeapi.co/api/v2/pokemon/1/',
    types: [{ type: { name: 'grass' } }],
    id: 1,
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
    sprites: { front_default: 'sprite-url-1' },
    caughtAt: '2025-11-18T17:00:00.000Z'
  },
  {
    name: 'ivysaur',
    url: 'https://pokeapi.co/api/v2/pokemon/2/',
    types: [{ type: { name: 'grass' } }],
    id: 2,
    height: 10,
    weight: 130,
    stats: [
      { stat: { name: 'hp' }, base_stat: 60 },
      { stat: { name: 'attack' }, base_stat: 62 },
      { stat: { name: 'defense' }, base_stat: 63 },
      { stat: { name: 'special-attack' }, base_stat: 80 },
      { stat: { name: 'special-defense' }, base_stat: 80 },
      { stat: { name: 'speed' }, base_stat: 60 }
    ],
    sprites: { front_default: 'sprite-url-2' },
    caughtAt: null
  }
];

describe('AllPokemon.vue', () => {
  let pinia;
  let store;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    store = usePokedexStore();

    // Set a known state
    store.allPokemon = exampleAllPokemon;
    store.loading = false;
    store.error = null;
    store.caughtPokemon = {
      bulbasaur: { ...exampleAllPokemon[0] }
    };
  });

  it('renders all Pokemon cards', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonCard, PokemonDetails }
      }
    });
    await flushPromises();

    // Should render both pokemon
    expect(wrapper.findAllComponents(PokemonCard)).toHaveLength(2);
    expect(wrapper.html()).toContain('bulbasaur');
    expect(wrapper.html()).toContain('ivysaur');
  });

  it('shows loading spinner if loading is true', async () => {
    store.loading = true;
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia]
      }
    });
    await flushPromises();
    expect(wrapper.html()).toContain('spinner');
    // Or check for class name/icon used for spinner
  });

  it('shows error message if error is set', async () => {
    store.error = 'Test Error';
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia]
      }
    });
    await flushPromises();
    expect(wrapper.text()).toContain('Test Error');
  });

  it('filters by type correctly', async () => {
    api.fetchAllTypes.mockResolvedValueOnce(['grass', 'fire', 'water']);
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia]
      }
    });
    await flushPromises();

    // Simulate selecting "grass" filter
    await wrapper.find('[data-test="filter-type"]').setValue('grass');
    await flushPromises();

    // Both pokemon are grass, so still shows both
    expect(wrapper.findAllComponents(PokemonCard)).toHaveLength(2);
  });

  it('sorts by HP correctly', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia]
      }
    });
    await flushPromises();

    await wrapper.find('[data-test="sort-stat"]').setValue('hp');
    await flushPromises();

    // Ivysaur's HP is higher than Bulbasaur's
    const cardNames = wrapper.findAllComponents(PokemonCard).map(card => card.text());
    expect(cardNames[0]).toContain('ivysaur');
    expect(cardNames[1]).toContain('bulbasaur');
  });

  it('opens details dialog when card is clicked', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonDetails }
      }
    });
    await flushPromises();

    // Click the first PokemonCard
    await wrapper.findAllComponents(PokemonCard)[0].trigger('click');
    await flushPromises();
    // Expect the PokemonDetails dialog to appear
    expect(wrapper.findComponent(PokemonDetails).exists()).toBe(true);
  });
});
