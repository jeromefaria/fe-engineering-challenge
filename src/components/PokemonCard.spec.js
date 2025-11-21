import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonCard from './PokemonCard.vue';
import placeholderImage from '@/assets/placeholder.png';

const pokemon = {
  id: 1,
  name: 'bulbasaur',
  height: 7,
  weight: 69,
  sprites: { front_default: 'https://example.com/sprite.png' },
  types: [{ type: { name: 'grass' } }, { type: { name: 'poison' } }],
  stats: [
    { stat: { name: 'hp' }, base_stat: 45 },
    { stat: { name: 'attack' }, base_stat: 49 },
    { stat: { name: 'defense' }, base_stat: 49 },
    { stat: { name: 'special-attack' }, base_stat: 65 },
    { stat: { name: 'special-defense' }, base_stat: 65 },
    { stat: { name: 'speed' }, base_stat: 45 }
  ]
};

describe('PokemonCard.vue', () => {
  it('renders all key details', async () => {
    const wrapper = mount(PokemonCard, {
      props: { pokemon, isCaught: false }
    });
    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('Height: 7');
    expect(wrapper.text()).toContain('Weight: 69');
    expect(wrapper.text()).toContain('Types: grass, poison');
    expect(wrapper.text()).toContain('HP:');
    expect(wrapper.text()).toContain('Special Attack:');
    expect(wrapper.findAll('.stat-list li').length).toBe(6);
    expect(wrapper.find('.btn-primary').exists()).toBe(true);
    expect(wrapper.find('.pokemon-image').attributes('src')).toBe(pokemon.sprites.front_default);
  });

  it('shows the Release button when isCaught is true', () => {
    const wrapper = mount(PokemonCard, {
      props: { pokemon, isCaught: true }
    });
    expect(wrapper.find('.btn-secondary').exists()).toBe(true);
    expect(wrapper.text()).toContain('Release');
  });

  it('uses placeholder image when no sprite', () => {
    const altPokemon = { ...pokemon, sprites: {} };
    const wrapper = mount(PokemonCard, {
      props: { pokemon: altPokemon, isCaught: false }
    });
    expect(wrapper.find('.pokemon-image').attributes('src')).toBe(placeholderImage);
  });
});
