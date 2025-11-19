import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import MyPokedex from './MyPokedex.vue';
import placeholderImage from '@/assets/placeholder.png';

vi.mock('@/utils/csv', () => ({
  exportCaughtPokemonToCSV: vi.fn()
}));

import { exportCaughtPokemonToCSV } from '@/utils/csv';
import { usePokedexStore } from '@/stores/pokedex.store';

const exampleCaughtPokemon = [
  {
    id: 1,
    name: 'bulbasaur',
    caughtAt: '2025-11-18T17:00:00.000Z',
    notes: 'Starter',
    sprites: {
      front_default:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png'
    }
  },
  {
    id: 2,
    name: 'ivysaur',
    caughtAt: '2025-11-18T18:00:00.000Z',
    notes: '',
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

    store.$patch({ caughtPokemon: {} });

    const newCaught = {};
    exampleCaughtPokemon.forEach(pokemon => {
      newCaught[pokemon.name] = { ...pokemon };
    });
    store.$patch({ caughtPokemon: newCaught });

    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');
  });

  it('renders caught Pokémon images, notes, and placeholders properly', async () => {
    const wrapper = mount(MyPokedex, {
      global: { plugins: [pinia] }
    });

    // Allow full rendering cycle
    await new Promise(r => setTimeout(r, 50));
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('ivysaur');

    // Confirm notes textareas
    const textareas = wrapper.findAll('textarea');
    expect(textareas.length).toBe(exampleCaughtPokemon.length);
    expect(textareas[0].element.value).toBe('Starter');
    expect(textareas[1].element.value).toBe('');

    // Confirm images, including placeholder for missing sprite
    const imgs = wrapper.findAll('img');
    expect(imgs.length).toBe(exampleCaughtPokemon.length);
    expect(imgs[0].attributes('src')).toBe(exampleCaughtPokemon[0].sprites.front_default);
    expect(imgs[1].attributes('src')).toBe(placeholderImage);

    // Spinner div presence controlled in the component, no explicit test here
    expect(wrapper.text()).toContain('Caught on:');
  });

  it('calls uncatchPokemon when clicking Release button', async () => {
    const wrapper = mount(MyPokedex, {
      global: { plugins: [pinia] }
    });

    await new Promise(r => setTimeout(r, 50));
    await wrapper.vm.$nextTick();

    const buttons = wrapper.findAll('button.btn-secondary');
    expect(buttons.length).toBe(exampleCaughtPokemon.length);

    await buttons[0].trigger('click');
    expect(store.uncatchPokemon).toHaveBeenCalledWith('bulbasaur');
  });

  it('calls updateNotes on textarea blur after editing', async () => {
    const wrapper = mount(MyPokedex, {
      global: { plugins: [pinia] }
    });

    await new Promise(r => setTimeout(r, 50));
    await wrapper.vm.$nextTick();

    const textareas = wrapper.findAll('textarea');
    await textareas[0].setValue('Updated note');
    await textareas[0].trigger('blur');

    expect(store.updateNotes).toHaveBeenCalledWith('bulbasaur', 'Updated note');
  });

  it('calls CSV export utility on Export button click', async () => {
    const wrapper = mount(MyPokedex, {
      global: { plugins: [pinia] }
    });

    await new Promise(r => setTimeout(r, 50));
    await wrapper.vm.$nextTick();

    const exportButton = wrapper.find('button.export-button');
    expect(exportButton.exists()).toBe(true);
    await exportButton.trigger('click');

    expect(exportCaughtPokemonToCSV).toHaveBeenCalledWith(store.caughtPokemonList);
  });
});
