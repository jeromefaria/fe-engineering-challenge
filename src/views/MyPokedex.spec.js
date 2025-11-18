import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import MyPokedex from './MyPokedex.vue';
import { usePokedexStore } from '@/stores/pokedex.store';
import placeholderImage from '@/assets/placeholder.png';

const exampleCaughtPokemon = [
  {
    id: 1,
    name: 'bulbasaur',
    caughtAt: '2025-11-18T17:00:00.000Z',
    sprites: {
      front_default:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png'
    }
  },
  {
    id: 2,
    name: 'ivysaur',
    caughtAt: '2025-11-18T18:00:00.000Z',
    sprites: null
  }
];

describe('MyPokedex.vue', () => {
  let pinia;
  let store;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    store = usePokedexStore();

    // Set store state before each test
    store.caughtPokemon = {}; // reset to empty
    exampleCaughtPokemon.forEach(pokemon => {
      store.caughtPokemon[pokemon.name] = pokemon;
    });
  });

  it('renders caught Pokémon with images and caught date', async () => {
    const wrapper = mount(MyPokedex, {
      global: {
        plugins: [pinia]
      }
    });

    // Wait for Vue reactivity to update
    await wrapper.vm.$nextTick();

    // Assertions
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('ivysaur');

    const imgs = wrapper.findAll('img');
    expect(imgs.length).toBe(exampleCaughtPokemon.length);

    expect(imgs[0].attributes('src')).toBe(exampleCaughtPokemon[0].sprites.front_default);
    expect(imgs[1].attributes('src')).toBe(placeholderImage);

    expect(wrapper.html()).toMatch(/Caught on:/);

    // Release button triggers uncatchPokemon action
    const releaseSpy = vi.spyOn(store, 'uncatchPokemon');
    await wrapper.find('button').trigger('click');
    expect(releaseSpy).toHaveBeenCalledWith('bulbasaur');
  });
});
