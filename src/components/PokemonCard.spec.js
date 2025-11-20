import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import PokemonCard from './PokemonCard.vue';

const example = {
  name: 'bulbasaur',
  sprites: {
    front_default: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png'
  }
};

const props = { pokemon: example, isCaught: false };

describe('PokemonCard.vue', () => {
  it('renders Pokémon name and image', () => {
    const wrapper = mount(PokemonCard, { props: { ...props } });

    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.find('img').attributes('src')).toBe(example.sprites.front_default);
  });

  it('shows correct button text based on caught status', async () => {
    const caught = mount(PokemonCard, { props: { ...props, isCaught: true } });
    const uncaught = mount(PokemonCard, { props: { ...props } });

    expect(caught.text()).toContain('Release');
    expect(uncaught.text()).toContain('Catch');
  });

  it('emits toggle-catch event on button click', async () => {
    const wrapper = mount(PokemonCard, { props: { ...props } });

    await wrapper.find('button').trigger('click');

    expect(wrapper.emitted()).toHaveProperty('toggle-catch');
    expect(wrapper.emitted()['toggle-catch'][0]).toEqual([example]);
  });

  it('renders details slot content when provided', () => {
    const wrapper = mount(PokemonCard, {
      props: { ...props },
      slots: {
        details: '<div class="details-slot">Details content</div>'
      }
    });

    expect(wrapper.find('.details-slot').exists()).toBe(true);
    expect(wrapper.find('.details-slot').text()).toBe('Details content');
  });
});
