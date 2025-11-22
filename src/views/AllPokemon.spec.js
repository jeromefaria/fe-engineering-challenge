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
    const wrapper = mount(AllPokemon, {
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
    });
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('ivysaur');
    const input = wrapper.find('input.search-input');
    await input.setValue('bulba');
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).not.toContain('ivysaur');
  });

  it('renders caughtAt field for each Pokémon', async () => {
    store.$patch({ allPokemon: examplePokemon, caughtPokemon: [] });
    const wrapper = mount(AllPokemon, {
      global: { plugins: [pinia] }
    });
    expect(wrapper.html()).toContain('Caught At');
    expect(wrapper.html()).toContain('2025');
  });

  it('sorts Pokémon by caughtAt ascending', async () => {
    store.$patch({ allPokemon: examplePokemon, caughtPokemon: [] });
    const wrapper = mount(AllPokemon, {
      global: { plugins: [pinia] }
    });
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
    const wrapper = mount(AllPokemon, {
      global: { plugins: [pinia] }
    });
    // Set sortKey to caughtAt, desc order
    wrapper.vm.sortKey = 'caughtAt';
    wrapper.vm.sortOrder = 'desc';
    await wrapper.vm.$nextTick();
    const cards = wrapper.findAll('.pokemon-card');
    expect(cards[0].text()).toContain('ivysaur'); // latest caughtAt
    expect(cards[1].text()).toContain('bulbasaur');
  });
});
