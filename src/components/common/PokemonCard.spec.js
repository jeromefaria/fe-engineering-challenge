import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonCard from './PokemonCard.vue';

const examplePokemon = {
  name: 'bulbasaur',
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png'
  }
};

describe('PokemonCard.vue', () => {
  it('renders Pokémon name and image', () => {
    const wrapper = mount(PokemonCard, {
      props: {
        pokemon: examplePokemon,
        isCaught: false
      }
    });

    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.find('img').attributes('src')).toBe(examplePokemon.sprites.front_default);
  });

  it('shows correct button text based on caught status', async () => {
    const wrapperCaught = mount(PokemonCard, {
      props: {
        pokemon: examplePokemon,
        isCaught: true
      }
    });
    expect(wrapperCaught.text()).toContain('Release');

    const wrapperNotCaught = mount(PokemonCard, {
      props: {
        pokemon: examplePokemon,
        isCaught: false
      }
    });
    expect(wrapperNotCaught.text()).toContain('Catch');
  });

  it('emits toggle-catch event on button click', async () => {
    const wrapper = mount(PokemonCard, {
      props: {
        pokemon: examplePokemon,
        isCaught: false
      }
    });

    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted()).toHaveProperty('toggle-catch');
    expect(wrapper.emitted()['toggle-catch'][0]).toEqual([examplePokemon]);
  });
});
