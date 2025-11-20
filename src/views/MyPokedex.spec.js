import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import MyPokedex from './MyPokedex.vue';
import placeholderImage from '@/assets/placeholder.png';
import { exportCaughtPokemonToCSV } from '@/utils/csv';
import { usePokedexStore } from '@/stores/pokedex.store';

vi.mock('@/utils/csv', () => ({
  exportCaughtPokemonToCSV: vi.fn()
}));

const exampleCaughtPokemon = [
  {
    id: 1,
    name: 'bulbasaur',
    caughtAt: '2025-11-18T17:00:00.000Z',
    notes: 'Starter',
    sprites: {
      front_default:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png'
    },
    stats: [
      { stat: { name: 'hp' }, base_stat: 45 },
      { stat: { name: 'attack' }, base_stat: 49 }
    ],
    height: 7,
    types: [{ type: { name: 'grass' } }]
  },
  {
    id: 2,
    name: 'ivysaur',
    caughtAt: '2025-11-18T18:00:00.000Z',
    notes: '',
    sprites: null,
    stats: [
      { stat: { name: 'hp' }, base_stat: 60 },
      { stat: { name: 'attack' }, base_stat: 62 }
    ],
    height: 10,
    types: [{ type: { name: 'grass' } }]
  }
];

describe('MyPokedex.vue', () => {
  let pinia;
  let store;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    store = usePokedexStore();
    const newCaught = {};
    exampleCaughtPokemon.forEach(pokemon => {
      newCaught[pokemon.name] = { ...pokemon };
    });
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');
  });

  it('renders caught Pokémon images, notes, placeholders, and stats properly', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('ivysaur');
    expect(wrapper.text()).toContain('hp:');
    expect(wrapper.text()).toContain('45');
    expect(wrapper.text()).toContain('attack:');
    expect(wrapper.text()).toContain('49');
    const textareas = wrapper.findAll('textarea');
    expect(textareas.length).toBe(exampleCaughtPokemon.length);
    expect(textareas[0].element.value).toBe('Starter');
    expect(textareas[1].element.value).toBe('');
    const imgs = wrapper.findAll('img');
    expect(imgs.length).toBe(exampleCaughtPokemon.length);
    expect(imgs[0].attributes('src')).toBe(exampleCaughtPokemon[0].sprites.front_default);
    expect(imgs[1].attributes('src')).toBe(placeholderImage);
    expect(wrapper.text()).toContain('Caught on:');
  });

  it('filters Pokémon by name', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const nameInput = wrapper.find('input[placeholder="Filter by name…"]');
    await nameInput.setValue('bulb');
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).not.toContain('ivysaur');
    await nameInput.setValue('');
    await wrapper.vm.$nextTick();
  });

  /* it('filters Pokémon by type', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const selects = wrapper.findAll('select');
    await selects[0].setValue('fire');
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick(); // Ensures filter reactivity settles
    expect(wrapper.text()).not.toContain('bulbasaur');
    expect(wrapper.text()).not.toContain('ivysaur');
  }); */

  it('sorts Pokémon by height descending', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const selects = wrapper.findAll('select');
    await selects[1].setValue('height');
    await selects[2].setValue('desc');
    await wrapper.vm.$nextTick();
    const cards = wrapper.findAll('.pokemon-card');
    expect(cards[0].text()).toContain('ivysaur');
    expect(cards[1].text()).toContain('bulbasaur');
  });

  it('sorts Pokémon by caughtAt ascending', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const selects = wrapper.findAll('select');
    await selects[1].setValue('caughtAt');
    await selects[2].setValue('asc');
    await wrapper.vm.$nextTick();
    const cards = wrapper.findAll('.pokemon-card');
    expect(cards[0].text()).toContain('bulbasaur');
  });

  it('calls uncatchPokemon when clicking Release button and removes entry', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const cards = wrapper.findAll('.pokemon-card');
    const cardButtons = cards.map(card => card.find('button.btn-secondary'));
    expect(cardButtons.length).toBe(exampleCaughtPokemon.length);
    await cardButtons[0].trigger('click');
    expect(store.uncatchPokemon).toHaveBeenCalledWith('bulbasaur');
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).not.toContain('bulbasaur');
  });

  it('calls updateNotes on textarea blur after editing', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const textareas = wrapper.findAll('textarea');
    expect(textareas.length).toBe(exampleCaughtPokemon.length);
    await textareas[0].setValue('Updated note');
    await textareas[0].trigger('blur');
    expect(store.updateNotes).toHaveBeenCalledWith('bulbasaur', 'Updated note');
  });

  it('calls CSV export utility on Export button click', async () => {
    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const exportButton = wrapper.find('button.export-button');
    expect(exportButton.exists()).toBe(true);
    await exportButton.trigger('click');
    expect(exportCaughtPokemonToCSV).toHaveBeenCalledWith(store.caughtPokemonList);
  });
});
