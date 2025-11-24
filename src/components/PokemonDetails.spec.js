import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonDetails from './PokemonDetails.vue';

const pokemon = {
  height: 7,
  weight: 69,
  stats: [
    { stat: { name: 'hp' }, base_stat: 45 },
    { stat: { name: 'attack' }, base_stat: 49 },
    { stat: { name: 'defense' }, base_stat: 49 },
    { stat: { name: 'special-attack' }, base_stat: 65 },
    { stat: { name: 'special-defense' }, base_stat: 65 },
    { stat: { name: 'speed' }, base_stat: 45 }
  ]
};

describe('PokemonDetails.vue', () => {
  it('renders all stats, height, and weight', () => {
    const options = { props: { pokemon } };
    const wrapper = mount(PokemonDetails, options);

    expect(wrapper.text()).toContain('Height: 7');
    expect(wrapper.text()).toContain('Weight: 69');
    expect(wrapper.text()).toContain('HP: 45');
    expect(wrapper.text()).toContain('Attack: 49');
    expect(wrapper.text()).toContain('Defense: 49');
    expect(wrapper.text()).toContain('Sp. Atk: 65');
    expect(wrapper.text()).toContain('Sp. Def: 65');
    expect(wrapper.text()).toContain('Speed: 45');
  });
});
