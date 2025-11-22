/**
 * 🧪 PokemonCard Component Tests
 * Comprehensive tests for PokemonCard component including share functionality
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonCard from './PokemonCard.vue';
import * as shareModule from '@/utils/share';

// 🎮 Mock Pokemon data
const mockPokemon = {
  id: 1,
  name: 'bulbasaur',
  height: 7,
  weight: 69,
  sprites: {
    front_default: 'https://example.com/bulbasaur.png'
  },
  types: [{ type: { name: 'grass' } }, { type: { name: 'poison' } }],
  stats: [
    { stat: { name: 'hp' }, base_stat: 45 },
    { stat: { name: 'attack' }, base_stat: 49 },
    { stat: { name: 'defense' }, base_stat: 49 },
    { stat: { name: 'speed' }, base_stat: 45 }
  ]
};

describe('PokemonCard', () => {
  let sharePokemonSpy;

  beforeEach(() => {
    // 🎭 Mock share function
    sharePokemonSpy = vi.spyOn(shareModule, 'sharePokemon');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ========================================
  // 🎨 Rendering Tests
  // ========================================

  describe('Rendering', () => {
    it('renders pokemon name correctly', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      expect(wrapper.find('.pokemon-name').text()).toBe('bulbasaur');
    });

    it('renders pokemon image with correct src', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const img = wrapper.find('.pokemon-image');
      expect(img.attributes('src')).toBe('https://example.com/bulbasaur.png');
      expect(img.attributes('alt')).toBe('bulbasaur sprite');
    });

    it('renders pokemon details correctly', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const details = wrapper.find('.pokemon-details').text();
      expect(details).toContain('Height: 7');
      expect(details).toContain('Weight: 69');
      expect(details).toContain('Types:');
      expect(details).toContain('grass');
      expect(details).toContain('poison');
    });

    it('renders stats correctly', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const stats = wrapper.findAll('.stat-list li');
      expect(stats).toHaveLength(4);
      expect(stats[0].text()).toBe('HP: 45');
      expect(stats[1].text()).toBe('Attack: 49');
      expect(stats[2].text()).toBe('Defense: 49');
      expect(stats[3].text()).toBe('Speed: 45');
    });

    it('uses placeholder image when sprite is missing', () => {
      const pokemonNoSprite = { ...mockPokemon, sprites: null };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonNoSprite, isCaught: false }
      });
      const img = wrapper.find('.pokemon-image');
      expect(img.attributes('src')).toContain('placeholder');
    });

    it('renders caughtAt field when present', () => {
      const pokemonWithCaughtAt = {
        ...mockPokemon,
        caughtAt: '2025-11-22T15:00:00.000Z'
      };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonWithCaughtAt, isCaught: true }
      });
      expect(wrapper.find('.caught-at-card').exists()).toBe(true);
      expect(wrapper.find('.caught-at-card').text()).toContain('Caught At:');
      expect(wrapper.find('.caught-at-card').text()).toContain('2025');
    });
  });

  // ========================================
  // 🎮 Button Interaction Tests
  // ========================================

  describe('Button Interactions', () => {
    it('shows "Catch" button when pokemon is not caught', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      expect(wrapper.find('[data-test="catch-btn"]').exists()).toBe(true);
      expect(wrapper.find('[data-test="release-btn"]').exists()).toBe(false);
    });

    it('shows "Release" button when pokemon is caught', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: true }
      });
      expect(wrapper.find('[data-test="catch-btn"]').exists()).toBe(false);
      expect(wrapper.find('[data-test="release-btn"]').exists()).toBe(true);
    });

    it('emits "catch" event when catch button is clicked', async () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      await wrapper.find('[data-test="catch-btn"]').trigger('click');
      expect(wrapper.emitted('catch')).toBeTruthy();
      expect(wrapper.emitted('catch')[0][0]).toEqual(mockPokemon);
    });

    it('emits "release" event when release button is clicked', async () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: true }
      });
      await wrapper.find('[data-test="release-btn"]').trigger('click');
      expect(wrapper.emitted('release')).toBeTruthy();
      expect(wrapper.emitted('release')[0][0]).toEqual(mockPokemon);
    });

    it('always shows share button regardless of caught status', () => {
      const wrapperNotCaught = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      expect(wrapperNotCaught.find('[data-test="share-btn"]').exists()).toBe(true);

      const wrapperCaught = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: true }
      });
      expect(wrapperCaught.find('[data-test="share-btn"]').exists()).toBe(true);
    });
  });

  // ========================================
  // 📤 Share Functionality Tests
  // ========================================

  describe('Share Functionality', () => {
    it('calls sharePokemon when share button is clicked', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      expect(sharePokemonSpy).toHaveBeenCalledWith(mockPokemon, false);
    });

    it('passes caught status to share function when pokemon is caught', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: true }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      expect(sharePokemonSpy).toHaveBeenCalledWith(mockPokemon, true);
    });

    it('displays success message when native share succeeds', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Shared successfully!');
      expect(message.classes()).toContain('success');
    });

    it('displays success message when clipboard share succeeds', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'clipboard' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Copied to clipboard!');
      expect(message.classes()).toContain('success');
    });

    it('displays error message when share fails', async () => {
      sharePokemonSpy.mockResolvedValue({
        success: false,
        error: 'Failed to copy to clipboard'
      });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Failed to copy to clipboard');
      expect(message.classes()).toContain('error');
    });

    it('displays error message when share is cancelled', async () => {
      sharePokemonSpy.mockResolvedValue({
        success: false,
        error: 'Share cancelled'
      });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Share cancelled');
      expect(message.classes()).toContain('error');
    });

    it('handles unexpected errors gracefully', async () => {
      sharePokemonSpy.mockRejectedValue(new Error('Unexpected error'));

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Failed to share');
      expect(message.classes()).toContain('error');
    });

    it('hides share message after timeout', async () => {
      vi.useFakeTimers();
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      // ✅ Message should be visible initially
      expect(wrapper.find('.share-message').exists()).toBe(true);

      // ⏱️ Fast-forward time
      vi.advanceTimersByTime(3000);
      await wrapper.vm.$nextTick();

      // ❌ Message should be hidden after timeout
      expect(wrapper.find('.share-message').exists()).toBe(false);

      vi.useRealTimers();
    });
  });

  // ========================================
  // ♿ Accessibility Tests
  // ========================================

  describe('Accessibility', () => {
    it('has proper ARIA labels for card', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const card = wrapper.find('.pokemon-card');
      expect(card.attributes('aria-label')).toBe('Pokemon card for bulbasaur');
      expect(card.attributes('role')).toBe('group');
      expect(card.attributes('tabindex')).toBe('0');
    });

    it('has proper ARIA labels for catch button', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const button = wrapper.find('[data-test="catch-btn"]');
      expect(button.attributes('aria-label')).toBe('Catch bulbasaur');
    });

    it('has proper ARIA labels for release button', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: true }
      });
      const button = wrapper.find('[data-test="release-btn"]');
      expect(button.attributes('aria-label')).toBe('Release bulbasaur');
    });

    it('has proper ARIA labels for share button', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const button = wrapper.find('[data-test="share-btn"]');
      expect(button.attributes('aria-label')).toBe('Share bulbasaur');
    });

    it('has contextual tooltip for share button based on caught status', () => {
      const wrapperNotCaught = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      expect(wrapperNotCaught.find('[data-test="share-btn"]').attributes('title')).toBe(
        'Share this Pokémon'
      );

      const wrapperCaught = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: true }
      });
      expect(wrapperCaught.find('[data-test="share-btn"]').attributes('title')).toBe(
        'Share this caught Pokémon!'
      );
    });

    it('has proper alt text for image', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const img = wrapper.find('.pokemon-image');
      expect(img.attributes('alt')).toBe('bulbasaur sprite');
    });

    it('uses lazy loading for images', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      const img = wrapper.find('.pokemon-image');
      expect(img.attributes('loading')).toBe('lazy');
    });
  });

  // ========================================
  // 🎯 Edge Cases
  // ========================================

  describe('Edge Cases', () => {
    it('handles pokemon with no stats gracefully', () => {
      const pokemonNoStats = { ...mockPokemon, stats: null };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonNoStats, isCaught: false }
      });
      expect(wrapper.find('.stat-list').exists()).toBe(false);
    });

    it('handles pokemon with empty stats array', () => {
      const pokemonEmptyStats = { ...mockPokemon, stats: [] };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonEmptyStats, isCaught: false }
      });
      expect(wrapper.find('.stat-list').exists()).toBe(false);
    });

    it('handles pokemon with no types gracefully', () => {
      const pokemonNoTypes = { ...mockPokemon, types: null };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonNoTypes, isCaught: false }
      });
      const details = wrapper.find('.pokemon-details').text();
      expect(details).toContain('Types:');
      expect(details).toContain('Unknown');
    });

    it('handles pokemon with empty types array', () => {
      const pokemonEmptyTypes = { ...mockPokemon, types: [] };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonEmptyTypes, isCaught: false }
      });
      const details = wrapper.find('.pokemon-details').text();
      expect(details).toContain('Types:');
    });

    it('handles pokemon with single type', () => {
      const pokemonSingleType = {
        ...mockPokemon,
        types: [{ type: { name: 'electric' } }]
      };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonSingleType, isCaught: false }
      });
      const details = wrapper.find('.pokemon-details').text();
      expect(details).toContain('electric');
      expect(details).not.toContain(',');
    });

    it('formats stat labels correctly for hyphenated names', () => {
      const pokemonSpecialStats = {
        ...mockPokemon,
        stats: [
          { stat: { name: 'special-attack' }, base_stat: 65 },
          { stat: { name: 'special-defense' }, base_stat: 65 }
        ]
      };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonSpecialStats, isCaught: false }
      });
      const stats = wrapper.findAll('.stat-list li');
      expect(stats[0].text()).toContain('Special Attack');
      expect(stats[1].text()).toContain('Special Defense');
    });

    it('handles rapid button clicks gracefully', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      const shareBtn = wrapper.find('[data-test="share-btn"]');

      // 🔄 Click multiple times rapidly
      await shareBtn.trigger('click');
      await shareBtn.trigger('click');
      await shareBtn.trigger('click');
      await wrapper.vm.$nextTick();

      // Should still work without errors
      expect(sharePokemonSpy).toHaveBeenCalled();
      expect(wrapper.find('.share-message').exists()).toBe(true);
    });

    it('handles share during transition gracefully', async () => {
      vi.useFakeTimers();
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      // First share
      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();
      expect(wrapper.find('.share-message').text()).toBe('Shared successfully!');

      // Fast-forward halfway through timeout
      vi.advanceTimersByTime(1500);

      // Second share before first message disappears
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'clipboard' });
      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      // Should show new message
      expect(wrapper.find('.share-message').text()).toBe('Copied to clipboard!');

      vi.useRealTimers();
    });

    it('handles missing pokemon name gracefully', () => {
      const pokemonNoName = { ...mockPokemon, name: '' };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonNoName, isCaught: false }
      });
      expect(wrapper.find('.pokemon-name').text()).toBe('');
    });

    it('handles very long pokemon names', () => {
      const pokemonLongName = {
        ...mockPokemon,
        name: 'verylongpokemonnamethatexceedsnormallength'
      };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonLongName, isCaught: false }
      });
      expect(wrapper.find('.pokemon-name').text()).toBe(
        'verylongpokemonnamethatexceedsnormallength'
      );
    });

    it('handles pokemon with many types', () => {
      const pokemonManyTypes = {
        ...mockPokemon,
        types: [
          { type: { name: 'type1' } },
          { type: { name: 'type2' } },
          { type: { name: 'type3' } }
        ]
      };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonManyTypes, isCaught: false }
      });
      const details = wrapper.find('.pokemon-details').text();
      expect(details).toContain('type1');
      expect(details).toContain('type2');
      expect(details).toContain('type3');
    });

    it('handles pokemon with many stats', () => {
      const pokemonManyStats = {
        ...mockPokemon,
        stats: [
          { stat: { name: 'hp' }, base_stat: 45 },
          { stat: { name: 'attack' }, base_stat: 49 },
          { stat: { name: 'defense' }, base_stat: 49 },
          { stat: { name: 'special-attack' }, base_stat: 65 },
          { stat: { name: 'special-defense' }, base_stat: 65 },
          { stat: { name: 'speed' }, base_stat: 45 }
        ]
      };
      const wrapper = mount(PokemonCard, {
        props: { pokemon: pokemonManyStats, isCaught: false }
      });
      const stats = wrapper.findAll('.stat-list li');
      expect(stats).toHaveLength(6);
    });
  });

  // ========================================
  // 🎨 Style and Layout Tests
  // ========================================

  describe('Style and Layout', () => {
    it('applies correct CSS classes', () => {
      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      expect(wrapper.find('.pokemon-card').exists()).toBe(true);
      expect(wrapper.find('.pokemon-image').exists()).toBe(true);
      expect(wrapper.find('.pokemon-name').exists()).toBe(true);
      expect(wrapper.find('.pokemon-details').exists()).toBe(true);
      expect(wrapper.find('.button-group').exists()).toBe(true);
    });

    it('applies correct button classes', () => {
      const wrapperNotCaught = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });
      expect(wrapperNotCaught.find('.btn-primary').exists()).toBe(true);
      expect(wrapperNotCaught.find('.btn-share').exists()).toBe(true);

      const wrapperCaught = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: true }
      });
      expect(wrapperCaught.find('.btn-secondary').exists()).toBe(true);
      expect(wrapperCaught.find('.btn-share').exists()).toBe(true);
    });

    it('applies fade transition to share message', () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonCard, {
        props: { pokemon: mockPokemon, isCaught: false }
      });

      const transition = wrapper.findComponent({ name: 'transition' });
      expect(transition.exists()).toBe(true);
      expect(transition.attributes('name')).toBe('fade');
    });
  });
});
