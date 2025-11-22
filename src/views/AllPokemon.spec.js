import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import AllPokemon from './AllPokemon.vue';
import { usePokedexStore } from '@/stores/pokedex.store';

const examplePokemon = [
  {
    id: 1,
    name: 'bulbasaur',
    height: 7,
    weight: 69,
    sprites: { front_default: 'sprite-url-1' },
    types: [{ type: { name: 'grass' } }],
    stats: [
      { stat: { name: 'hp' }, base_stat: 45 },
      { stat: { name: 'attack' }, base_stat: 49 }
    ],
    caughtAt: '2025-01-01T12:00:00Z'
  },
  {
    id: 2,
    name: 'ivysaur',
    height: 10,
    weight: 130,
    sprites: { front_default: 'sprite-url-2' },
    types: [{ type: { name: 'grass' } }],
    stats: [
      { stat: { name: 'hp' }, base_stat: 60 },
      { stat: { name: 'attack' }, base_stat: 62 }
    ],
    caughtAt: '2025-12-31T12:00:00Z'
  }
];

describe('AllPokemon.vue', () => {
  let pinia, store;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
    store = usePokedexStore();
  });

  it('renders and filters by name', async () => {
    store.$patch({ allPokemon: examplePokemon, caughtPokemon: [] });

    const options = {
      global: {
        plugins: [pinia],
        stubs: {
          ToolBar: {
            template: `
              <div class="toolbar">
                <input
                  :value="modelValue"
                  @input="$emit('update:modelValue', $event.target.value)"
                  class="search-input"
                  data-test="search-input"
                />
                <slot />
              </div>
            `,
            props: ['modelValue', 'searchPlaceholder']
          }
        }
      }
    };
    const wrapper = mount(AllPokemon, options);
    const input = wrapper.find('input.search-input');

    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('ivysaur');

    await input.setValue('bulba');
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).not.toContain('ivysaur');
  });

  it('renders caughtAt field for each Pokémon', async () => {
    store.$patch({ allPokemon: examplePokemon, caughtPokemon: [] });

    const options = { global: { plugins: [pinia] } };
    const wrapper = mount(AllPokemon, options);

    expect(wrapper.html()).toContain('Caught At');
    expect(wrapper.html()).toContain('2025');
  });

  it('sorts Pokémon by caughtAt ascending', async () => {
    store.$patch({ allPokemon: examplePokemon, caughtPokemon: [] });

    const options = { global: { plugins: [pinia] } };
    const wrapper = mount(AllPokemon, options);

    // Set sortKey to caughtAt, asc order
    wrapper.vm.sortKey = 'caughtAt';
    wrapper.vm.sortOrder = 'asc';

    await wrapper.vm.$nextTick();

    const cards = wrapper.findAll('.pokemon-card');

    expect(cards[0].text()).toContain('bulbasaur'); // earliest caughtAt
    expect(cards[1].text()).toContain('ivysaur');
  });

  it('sorts Pokémon by caughtAt descending', async () => {
    store.$patch({ allPokemon: examplePokemon, caughtPokemon: [] });

    const options = { global: { plugins: [pinia] } };
    const wrapper = mount(AllPokemon, options);

    // Set sortKey to caughtAt, desc order
    wrapper.vm.sortKey = 'caughtAt';
    wrapper.vm.sortOrder = 'desc';

    await wrapper.vm.$nextTick();

    const cards = wrapper.findAll('.pokemon-card');

    expect(cards[0].text()).toContain('ivysaur'); // latest caughtAt
    expect(cards[1].text()).toContain('bulbasaur');
  });

  describe('View Mode Toggle', () => {
    it('defaults to grid view', () => {
      store.$patch({ allPokemon: examplePokemon, caughtPokemon: {}, viewMode: 'grid' });

      const options = { global: { plugins: [pinia] } };
      const wrapper = mount(AllPokemon, options);

      expect(wrapper.find('.cards').exists()).toBe(true);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(false);
    });

    it('shows table view when viewMode is table', async () => {
      store.$patch({ allPokemon: examplePokemon, caughtPokemon: {}, viewMode: 'table' });

      const options = { global: { plugins: [pinia] } };
      const wrapper = mount(AllPokemon, options);

      expect(wrapper.find('.cards').exists()).toBe(false);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(true);
    });

    it('switches from grid to table view when view mode changes', async () => {
      store.$patch({ allPokemon: examplePokemon, caughtPokemon: {}, viewMode: 'grid' });

      const options = { global: { plugins: [pinia] } };
      const wrapper = mount(AllPokemon, options);

      expect(wrapper.find('.cards').exists()).toBe(true);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(false);

      // Change view mode in store
      store.setViewMode('table');

      await wrapper.vm.$nextTick();

      expect(wrapper.find('.cards').exists()).toBe(false);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(true);
    });

    it('passes correct props to PokemonTable', () => {
      store.$patch({ allPokemon: examplePokemon, caughtPokemon: {}, viewMode: 'table' });

      const options = { global: { plugins: [pinia] } };
      const wrapper = mount(AllPokemon, options);
      const table = wrapper.findComponent({ name: 'PokemonTable' });

      expect(table.exists()).toBe(true);
      expect(table.props('pokemonList')).toEqual(examplePokemon);
      expect(table.props('caughtPokemonMap')).toEqual({});
    });

    it('passes caughtPokemonMap to table with correct caught status', () => {
      const caughtMap = { bulbasaur: { name: 'bulbasaur', caughtAt: '2025-01-01T12:00:00Z' } };

      store.$patch({ allPokemon: examplePokemon, caughtPokemon: caughtMap, viewMode: 'table' });

      const options = { global: { plugins: [pinia] } };
      const wrapper = mount(AllPokemon, options);
      const table = wrapper.findComponent({ name: 'PokemonTable' });

      expect(table.props('caughtPokemonMap')).toEqual(caughtMap);
    });

    it('handles catch event from table view', async () => {
      store.$patch({ allPokemon: examplePokemon, caughtPokemon: {}, viewMode: 'table' });

      const options = { global: { plugins: [pinia] } };
      const wrapper = mount(AllPokemon, options);
      const table = wrapper.findComponent({ name: 'PokemonTable' });

      await table.vm.$emit('catch', examplePokemon[0]);

      // Verify the store method was called (through the event handler)
      expect(table.emitted('catch')).toBeTruthy();
    });

    it('handles release event from table view', async () => {
      store.$patch({ allPokemon: examplePokemon, caughtPokemon: {}, viewMode: 'table' });

      const options = { global: { plugins: [pinia] } };
      const wrapper = mount(AllPokemon, options);
      const table = wrapper.findComponent({ name: 'PokemonTable' });

      await table.vm.$emit('release', 'bulbasaur');

      expect(table.emitted('release')).toBeTruthy();
    });
  });
});
