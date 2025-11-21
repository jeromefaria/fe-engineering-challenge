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
    ]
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
    ]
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
    store.$patch({ allPokemon: examplePokemon, caughtPokemon: {} });
    const wrapper = mount(AllPokemon, {
      global: { plugins: [pinia] }
    });
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('ivysaur');
    const input = wrapper.find('input.search-input');
    await input.setValue('bulba');
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).not.toContain('ivysaur');
  });

  /* it('shows error and empty message', async () => {
    store.$patch({ allPokemon: [], caughtPokemon: {} });
    const wrapper = mount(AllPokemon, {
      global: { plugins: [pinia] }
    });
    // Set error and empty state
    await wrapper.setData({ error: 'Failed to load' }); // error takes priority
    expect(wrapper.text()).toContain('Failed to load');
    // Remove error to show empty state
    await wrapper.setData({ error: '', searchTerm: '', });
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('No Pokémon found.');
  }); */
  it('shows error and empty message', async () => {
    store.$patch({ allPokemon: [], caughtPokemon: {} });
    const wrapper = mount(AllPokemon, {
      global: { plugins: [pinia] }
    });
    // Set error and empty state
    wrapper.vm.error = 'Failed to load';
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('Failed to load');
    // Remove error to show empty state
    wrapper.vm.error = '';
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('No Pokémon found.');
  });

  it('shows catch/release status with correct button', async () => {
    store.$patch({
      allPokemon: [examplePokemon[0]],
      caughtPokemon: { bulbasaur: examplePokemon[0] }
    });
    const wrapper = mount(AllPokemon, {
      global: { plugins: [pinia] }
    });
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('Release');
  });
});
