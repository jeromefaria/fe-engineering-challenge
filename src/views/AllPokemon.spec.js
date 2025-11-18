import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import flushPromises from 'flush-promises';

import AllPokemon from './AllPokemon.vue';
import PokemonCard from '@/components/common/PokemonCard.vue';
import { usePokedexStore } from '@/stores/pokedex.store';

const exampleAllPokemon = [
  { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
  { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' }
];

describe('AllPokemon.vue', () => {
  let pinia;
  let store;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    store = usePokedexStore();

    store.allPokemon = exampleAllPokemon;
    store.loading = false;
    store.error = null;
    store.caughtPokemon = { bulbasaur: { name: 'bulbasaur' } };
    store.fetchAllPokemon = vi.fn();
    store.caughtPokemon = { bulbasaur: { name: 'bulbasaur' } };
    store.catchPokemon = vi.fn();
    store.uncatchPokemon = vi.fn();
  });

  it('renders the Pokémon cards correctly', async () => {
    const wrapper = mount(AllPokemon, {
      global: {
        plugins: [pinia],
        components: { PokemonCard }
      }
    });

    await flushPromises();
    await wrapper.vm.$nextTick();

    const cards = wrapper.findAllComponents(PokemonCard);
    expect(cards.length).toBe(2);
    expect(cards[0].props('pokemon')).toEqual(exampleAllPokemon[0]);
    expect(cards[0].props('isCaught')).toBe(true);
  });
});
