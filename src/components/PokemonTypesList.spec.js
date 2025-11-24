import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonTypesList from './PokemonTypesList.vue';

describe('PokemonTypesList', () => {
  describe('Rendering - Plain Variant', () => {
    it('renders types as comma-separated list', () => {
      const types = [{ type: { name: 'electric' } }, { type: { name: 'flying' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'plain' }
      });

      const text = wrapper.text();
      expect(text).toContain('electric');
      expect(text).toContain('flying');
      expect(text).toContain(',');
    });

    it('renders single type without comma', () => {
      const types = [{ type: { name: 'fire' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'plain' }
      });

      const text = wrapper.text();
      expect(text).toBe('fire');
      expect(text).not.toContain(',');
    });

    it('renders three types with proper comma separation', () => {
      const types = [
        { type: { name: 'grass' } },
        { type: { name: 'poison' } },
        { type: { name: 'flying' } }
      ];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'plain' }
      });

      const text = wrapper.text();
      expect(text).toContain('grass,');
      expect(text).toContain('poison,');
      expect(text).toContain('flying');
      expect(text).not.toMatch(/flying,/);
    });

    it('does not apply type-badge class in plain variant', () => {
      const types = [{ type: { name: 'water' } }, { type: { name: 'ice' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'plain' }
      });

      const badges = wrapper.findAll('.type-badge');
      expect(badges.length).toBe(0);
    });
  });

  describe('Rendering - Badge Variant', () => {
    it('applies type-badge class to each type', () => {
      const types = [{ type: { name: 'dragon' } }, { type: { name: 'psychic' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'badge' }
      });

      const badges = wrapper.findAll('.type-badge');
      expect(badges.length).toBe(2);
      expect(badges[0].text()).toContain('dragon');
      expect(badges[1].text()).toContain('psychic');
    });

    it('renders types with commas in badge variant', () => {
      const types = [{ type: { name: 'rock' } }, { type: { name: 'ground' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'badge' }
      });

      const text = wrapper.text();
      expect(text).toContain('rock,');
      expect(text).toContain('ground');
    });

    it('single type in badge variant has no comma', () => {
      const types = [{ type: { name: 'fairy' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'badge' }
      });

      const text = wrapper.text();
      expect(text).toBe('fairy');
      expect(text).not.toContain(',');
    });
  });

  describe('Empty/Null Types', () => {
    it('renders "Unknown" when types is empty array', () => {
      const wrapper = mount(PokemonTypesList, {
        props: { types: [] }
      });

      expect(wrapper.text()).toBe('Unknown');
    });

    it('renders "Unknown" when types is null', () => {
      const wrapper = mount(PokemonTypesList, {
        props: { types: null }
      });

      expect(wrapper.text()).toBe('Unknown');
    });

    it('renders "Unknown" when types is undefined', () => {
      const wrapper = mount(PokemonTypesList, {
        props: { types: undefined }
      });

      expect(wrapper.text()).toBe('Unknown');
    });

    it('allows custom empty slot content', () => {
      const wrapper = mount(PokemonTypesList, {
        props: { types: [] },
        slots: {
          empty: 'No types available'
        }
      });

      expect(wrapper.text()).toBe('No types available');
      expect(wrapper.text()).not.toContain('Unknown');
    });
  });

  describe('Prop Validation', () => {
    it('accepts valid types array', () => {
      const types = [{ type: { name: 'normal' } }, { type: { name: 'fighting' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.exists()).toBe(true);
    });

    it('accepts plain variant', () => {
      const types = [{ type: { name: 'steel' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'plain' }
      });

      expect(wrapper.exists()).toBe(true);
    });

    it('accepts badge variant', () => {
      const types = [{ type: { name: 'dark' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'badge' }
      });

      expect(wrapper.exists()).toBe(true);
    });

    it('defaults to plain variant when not specified', () => {
      const types = [{ type: { name: 'bug' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      const badges = wrapper.findAll('.type-badge');
      expect(badges.length).toBe(0);
    });
  });

  describe('Type Name Display', () => {
    it('displays type names correctly', () => {
      const types = [{ type: { name: 'electric' } }, { type: { name: 'steel' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.text()).toContain('electric');
      expect(wrapper.text()).toContain('steel');
    });

    it('preserves type name casing', () => {
      const types = [{ type: { name: 'Fire' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.text()).toContain('Fire');
    });

    it('handles hyphenated type names', () => {
      const types = [{ type: { name: 'grass-poison' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.text()).toBe('grass-poison');
    });
  });

  describe('Multiple Types', () => {
    it('handles dual types', () => {
      const types = [{ type: { name: 'water' } }, { type: { name: 'flying' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      const text = wrapper.text();
      expect(text).toBe('water, flying');
    });

    it('handles more than two types', () => {
      const types = [
        { type: { name: 'normal' } },
        { type: { name: 'psychic' } },
        { type: { name: 'flying' } },
        { type: { name: 'fairy' } }
      ];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      const spans = wrapper.findAll('span');
      expect(spans.length).toBeGreaterThan(3);
    });

    it('correctly places commas between all types', () => {
      const types = [
        { type: { name: 'type1' } },
        { type: { name: 'type2' } },
        { type: { name: 'type3' } }
      ];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      const text = wrapper.text();
      const commaCount = (text.match(/,/g) || []).length;
      expect(commaCount).toBe(2);
    });
  });

  describe('Key Generation', () => {
    it('uses type name as key', () => {
      const types = [{ type: { name: 'ghost' } }, { type: { name: 'poison' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      const typeSpans = wrapper.findAll('span').filter(span => {
        const text = span.text();
        return text === 'ghost' || text === 'ghost,' || text === 'poison';
      });

      expect(typeSpans.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('renders semantic HTML structure', () => {
      const types = [{ type: { name: 'ice' } }, { type: { name: 'water' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      const spans = wrapper.findAll('span');
      expect(spans.length).toBeGreaterThan(0);
    });

    it('empty state is accessible', () => {
      const wrapper = mount(PokemonTypesList, {
        props: { types: [] }
      });

      expect(wrapper.text().length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('handles types with empty type name', () => {
      const types = [{ type: { name: '' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.exists()).toBe(true);
    });

    it('handles types array with one valid and one empty', () => {
      const types = [{ type: { name: 'fire' } }, { type: { name: '' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.text()).toContain('fire');
    });

    it('handles special characters in type names', () => {
      const types = [{ type: { name: 'type-with-dash' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.text()).toBe('type-with-dash');
    });

    it('handles numeric type names', () => {
      const types = [{ type: { name: '123' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.text()).toBe('123');
    });
  });

  describe('Variant Switching', () => {
    it('switches between plain and badge variants', async () => {
      const types = [{ type: { name: 'electric' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'plain' }
      });

      expect(wrapper.findAll('.type-badge').length).toBe(0);

      await wrapper.setProps({ variant: 'badge' });

      expect(wrapper.findAll('.type-badge').length).toBe(1);
    });

    it('maintains type display when variant changes', async () => {
      const types = [{ type: { name: 'dragon' } }, { type: { name: 'fire' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types, variant: 'plain' }
      });

      const textBefore = wrapper.text();

      await wrapper.setProps({ variant: 'badge' });

      const textAfter = wrapper.text();

      expect(textBefore).toBe(textAfter);
    });
  });

  describe('Performance', () => {
    it('handles large number of types', () => {
      const types = Array.from({ length: 20 }, (_, i) => ({
        type: { name: `type${i}` }
      }));

      const wrapper = mount(PokemonTypesList, {
        props: { types }
      });

      expect(wrapper.exists()).toBe(true);
      const text = wrapper.text();
      expect(text).toContain('type0');
      expect(text).toContain('type19');
    });
  });

  describe('Integration', () => {
    it('works with real Pokemon data structure', () => {
      const pikachuTypes = [{ type: { name: 'electric' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types: pikachuTypes }
      });

      expect(wrapper.text()).toBe('electric');
    });

    it('works with dual-type Pokemon', () => {
      const charizardTypes = [{ type: { name: 'fire' } }, { type: { name: 'flying' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types: charizardTypes }
      });

      expect(wrapper.text()).toBe('fire, flying');
    });

    it('works with badge variant for table display', () => {
      const bulbasaurTypes = [{ type: { name: 'grass' } }, { type: { name: 'poison' } }];

      const wrapper = mount(PokemonTypesList, {
        props: { types: bulbasaurTypes, variant: 'badge' }
      });

      const badges = wrapper.findAll('.type-badge');
      expect(badges.length).toBe(2);
      expect(wrapper.text()).toContain('grass');
      expect(wrapper.text()).toContain('poison');
    });
  });
});
