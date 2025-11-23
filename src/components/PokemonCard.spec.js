import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonCard from './PokemonCard.vue';
import * as shareModule from '@/utils/share';

const createMockPokemon = (overrides = {}) => ({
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
  ],
  ...overrides
});

const mockPokemon = createMockPokemon();

const mountPokemonCard = (props = {}, options = {}) => {
  const defaultProps = { pokemon: mockPokemon, isCaught: false };
  return mount(PokemonCard, {
    props: { ...defaultProps, ...props },
    ...options
  });
};

describe('PokemonCard', () => {
  let sharePokemonSpy;

  beforeEach(() => {
    sharePokemonSpy = vi.spyOn(shareModule, 'sharePokemon');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render pokemon name correctly', () => {
      const wrapper = mountPokemonCard();

      expect(wrapper.find('.pokemon-card__name').text()).toBe('bulbasaur');
    });

    it('should render pokemon image with correct src and alt text', () => {
      const wrapper = mountPokemonCard();
      const img = wrapper.find('.pokemon-card__image');

      expect(img.attributes('src')).toBe('https://example.com/bulbasaur.png');
      expect(img.attributes('alt')).toBe('bulbasaur sprite');
    });

    it('should render pokemon physical details', () => {
      const wrapper = mountPokemonCard();
      const details = wrapper.find('.pokemon-card__details').text();

      expect(details).toContain('Height: 7');
      expect(details).toContain('Weight: 69');
      expect(details).toContain('Types:');
      expect(details).toContain('grass');
      expect(details).toContain('poison');
    });

    it('should render all pokemon stats', () => {
      const wrapper = mountPokemonCard();
      const stats = wrapper.findAll('.stat-list li');

      expect(stats).toHaveLength(4);
      expect(stats[0].text()).toBe('HP: 45');
      expect(stats[1].text()).toBe('Attack: 49');
      expect(stats[2].text()).toBe('Defense: 49');
      expect(stats[3].text()).toBe('Speed: 45');
    });

    it('should use placeholder image when sprite is missing', () => {
      const pokemon = createMockPokemon({ sprites: null });
      const wrapper = mountPokemonCard({ pokemon });
      const img = wrapper.find('.pokemon-card__image');

      expect(img.attributes('src')).toContain('placeholder');
    });

    it('should render caughtAt timestamp when pokemon is caught', () => {
      const pokemon = createMockPokemon({ caughtAt: '2025-11-22T15:00:00.000Z' });
      const wrapper = mountPokemonCard({ pokemon, isCaught: true });

      expect(wrapper.find('.pokemon-card__caught-at').exists()).toBe(true);
      expect(wrapper.find('.pokemon-card__caught-at').text()).toContain('Caught At:');
      expect(wrapper.find('.pokemon-card__caught-at').text()).toContain('2025');
    });
  });

  describe('Button Interactions', () => {
    it('should show catch button when pokemon is not caught', () => {
      const wrapper = mountPokemonCard({ isCaught: false });

      expect(wrapper.find('[data-test="catch-btn"]').exists()).toBe(true);
      expect(wrapper.find('[data-test="release-btn"]').exists()).toBe(false);
    });

    it('should show release button when pokemon is caught', () => {
      const wrapper = mountPokemonCard({ isCaught: true });

      expect(wrapper.find('[data-test="catch-btn"]').exists()).toBe(false);
      expect(wrapper.find('[data-test="release-btn"]').exists()).toBe(true);
    });

    it('should emit catch event with pokemon data when catch button clicked', async () => {
      const wrapper = mountPokemonCard({ isCaught: false });

      await wrapper.find('[data-test="catch-btn"]').trigger('click');

      expect(wrapper.emitted('catch')).toBeTruthy();
      expect(wrapper.emitted('catch')[0][0]).toEqual(mockPokemon);
    });

    it('should emit release event with pokemon data when release button clicked', async () => {
      const wrapper = mountPokemonCard({ isCaught: true });

      await wrapper.find('[data-test="release-btn"]').trigger('click');

      expect(wrapper.emitted('release')).toBeTruthy();
      expect(wrapper.emitted('release')[0][0]).toEqual(mockPokemon);
    });

    it('should always show share button regardless of caught status', () => {
      const wrapperNotCaught = mountPokemonCard({ isCaught: false });
      const wrapperCaught = mountPokemonCard({ isCaught: true });

      expect(wrapperNotCaught.find('[data-test="share-btn"]').exists()).toBe(true);
      expect(wrapperCaught.find('[data-test="share-btn"]').exists()).toBe(true);
    });
  });

  describe('Share Functionality', () => {
    it('should call sharePokemon with correct arguments when share button clicked', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });
      const wrapper = mountPokemonCard({ isCaught: false });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      expect(sharePokemonSpy).toHaveBeenCalledWith(mockPokemon, false);
    });

    it('should pass caught status to share function when pokemon is caught', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });
      const wrapper = mountPokemonCard({ isCaught: true });

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      expect(sharePokemonSpy).toHaveBeenCalledWith(mockPokemon, true);
    });

    it('should display success message when native share succeeds', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });
      const wrapper = mountPokemonCard();

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Shared successfully!');
      expect(message.classes()).toContain('success');
    });

    it('should display success message when clipboard share succeeds', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'clipboard' });
      const wrapper = mountPokemonCard();

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Copied to clipboard!');
      expect(message.classes()).toContain('success');
    });

    it('should display error message when share fails', async () => {
      sharePokemonSpy.mockResolvedValue({
        success: false,
        error: 'Failed to copy to clipboard'
      });
      const wrapper = mountPokemonCard();

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Failed to copy to clipboard');
      expect(message.classes()).toContain('error');
    });

    it('should display error message when share is cancelled', async () => {
      sharePokemonSpy.mockResolvedValue({
        success: false,
        error: 'Share cancelled'
      });
      const wrapper = mountPokemonCard();

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Share cancelled');
      expect(message.classes()).toContain('error');
    });

    it('should handle unexpected errors gracefully', async () => {
      sharePokemonSpy.mockRejectedValue(new Error('Unexpected error'));
      const wrapper = mountPokemonCard();

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      const message = wrapper.find('.share-message');
      expect(message.exists()).toBe(true);
      expect(message.text()).toBe('Failed to share');
      expect(message.classes()).toContain('error');
    });

    it('should hide share message after timeout', async () => {
      vi.useFakeTimers();
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });
      const wrapper = mountPokemonCard();

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();
      expect(wrapper.find('.share-message').exists()).toBe(true);

      vi.advanceTimersByTime(3000);
      await wrapper.vm.$nextTick();
      expect(wrapper.find('.share-message').exists()).toBe(false);

      vi.useRealTimers();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels and role for card element', () => {
      const wrapper = mountPokemonCard();
      const card = wrapper.find('.pokemon-card');

      expect(card.attributes('aria-label')).toBe('Pokemon card for bulbasaur');
      expect(card.attributes('role')).toBe('group');
      expect(card.attributes('tabindex')).toBe('0');
    });

    it('should have descriptive ARIA label for catch button', () => {
      const wrapper = mountPokemonCard({ isCaught: false });
      const button = wrapper.find('[data-test="catch-btn"]');

      expect(button.attributes('aria-label')).toBe('Catch bulbasaur');
    });

    it('should have descriptive ARIA label for release button', () => {
      const wrapper = mountPokemonCard({ isCaught: true });
      const button = wrapper.find('[data-test="release-btn"]');

      expect(button.attributes('aria-label')).toBe('Release bulbasaur');
    });

    it('should have descriptive ARIA label for share button', () => {
      const wrapper = mountPokemonCard();
      const button = wrapper.find('[data-test="share-btn"]');

      expect(button.attributes('aria-label')).toBe('Share bulbasaur');
    });

    it('should have contextual tooltip for share button based on caught status', () => {
      const wrapperNotCaught = mountPokemonCard({ isCaught: false });
      const wrapperCaught = mountPokemonCard({ isCaught: true });

      expect(wrapperNotCaught.find('[data-test="share-btn"]').attributes('title')).toBe(
        'Share this Pokémon'
      );
      expect(wrapperCaught.find('[data-test="share-btn"]').attributes('title')).toBe(
        'Share this caught Pokémon!'
      );
    });

    it('should have proper alt text for pokemon image', () => {
      const wrapper = mountPokemonCard();
      const img = wrapper.find('.pokemon-card__image');

      expect(img.attributes('alt')).toBe('bulbasaur sprite');
    });

    it('should use lazy loading for pokemon images', () => {
      const wrapper = mountPokemonCard();
      const img = wrapper.find('.pokemon-card__image');

      expect(img.attributes('loading')).toBe('lazy');
    });
  });

  describe('Edge Cases', () => {
    it('should handle pokemon with no stats gracefully', () => {
      const pokemon = createMockPokemon({ stats: null });
      const wrapper = mountPokemonCard({ pokemon });

      expect(wrapper.find('.stat-list').exists()).toBe(false);
    });

    it('should handle pokemon with empty stats array', () => {
      const pokemon = createMockPokemon({ stats: [] });
      const wrapper = mountPokemonCard({ pokemon });

      expect(wrapper.find('.stat-list').exists()).toBe(false);
    });

    it('should handle pokemon with no types gracefully', () => {
      const pokemon = createMockPokemon({ types: null });
      const wrapper = mountPokemonCard({ pokemon });
      const details = wrapper.find('.pokemon-card__details').text();

      expect(details).toContain('Types:');
      expect(details).toContain('Unknown');
    });

    it('should handle pokemon with empty types array', () => {
      const pokemon = createMockPokemon({ types: [] });
      const wrapper = mountPokemonCard({ pokemon });
      const details = wrapper.find('.pokemon-card__details').text();

      expect(details).toContain('Types:');
    });

    it('should handle pokemon with single type', () => {
      const pokemon = createMockPokemon({ types: [{ type: { name: 'electric' } }] });
      const wrapper = mountPokemonCard({ pokemon });
      const details = wrapper.find('.pokemon-card__details').text();

      expect(details).toContain('electric');
      expect(details).not.toContain(',');
    });

    it('should format stat labels correctly for hyphenated names', () => {
      const pokemon = createMockPokemon({
        stats: [
          { stat: { name: 'special-attack' }, base_stat: 65 },
          { stat: { name: 'special-defense' }, base_stat: 65 }
        ]
      });
      const wrapper = mountPokemonCard({ pokemon });
      const stats = wrapper.findAll('.stat-list li');

      expect(stats[0].text()).toContain('Special Attack');
      expect(stats[1].text()).toContain('Special Defense');
    });

    it('should handle rapid button clicks gracefully', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });
      const wrapper = mountPokemonCard();
      const shareBtn = wrapper.find('[data-test="share-btn"]');

      await shareBtn.trigger('click');
      await shareBtn.trigger('click');
      await shareBtn.trigger('click');
      await wrapper.vm.$nextTick();

      expect(sharePokemonSpy).toHaveBeenCalled();
      expect(wrapper.find('.share-message').exists()).toBe(true);
    });

    it('should handle share action during message transition', async () => {
      vi.useFakeTimers();
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });
      const wrapper = mountPokemonCard();

      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();
      expect(wrapper.find('.share-message').text()).toBe('Shared successfully!');

      vi.advanceTimersByTime(1500);

      sharePokemonSpy.mockResolvedValue({ success: true, method: 'clipboard' });
      await wrapper.find('[data-test="share-btn"]').trigger('click');
      await wrapper.vm.$nextTick();

      expect(wrapper.find('.share-message').text()).toBe('Copied to clipboard!');

      vi.useRealTimers();
    });

    it('should handle missing pokemon name', () => {
      const pokemon = createMockPokemon({ name: '' });
      const wrapper = mountPokemonCard({ pokemon });

      expect(wrapper.find('.pokemon-card__name').text()).toBe('');
    });

    it('should handle very long pokemon names', () => {
      const pokemon = createMockPokemon({ name: 'verylongpokemonnamethatexceedsnormallength' });
      const wrapper = mountPokemonCard({ pokemon });

      expect(wrapper.find('.pokemon-card__name').text()).toBe(
        'verylongpokemonnamethatexceedsnormallength'
      );
    });

    it('should handle pokemon with multiple types', () => {
      const pokemon = createMockPokemon({
        types: [
          { type: { name: 'type1' } },
          { type: { name: 'type2' } },
          { type: { name: 'type3' } }
        ]
      });
      const wrapper = mountPokemonCard({ pokemon });
      const details = wrapper.find('.pokemon-card__details').text();

      expect(details).toContain('type1');
      expect(details).toContain('type2');
      expect(details).toContain('type3');
    });

    it('should handle pokemon with all six stats', () => {
      const pokemon = createMockPokemon({
        stats: [
          { stat: { name: 'hp' }, base_stat: 45 },
          { stat: { name: 'attack' }, base_stat: 49 },
          { stat: { name: 'defense' }, base_stat: 49 },
          { stat: { name: 'special-attack' }, base_stat: 65 },
          { stat: { name: 'special-defense' }, base_stat: 65 },
          { stat: { name: 'speed' }, base_stat: 45 }
        ]
      });
      const wrapper = mountPokemonCard({ pokemon });
      const stats = wrapper.findAll('.stat-list li');

      expect(stats).toHaveLength(6);
    });
  });

  describe('Style and Layout', () => {
    it('should apply correct BEM CSS classes to card elements', () => {
      const wrapper = mountPokemonCard();

      expect(wrapper.find('.pokemon-card').exists()).toBe(true);
      expect(wrapper.find('.pokemon-card__image').exists()).toBe(true);
      expect(wrapper.find('.pokemon-card__name').exists()).toBe(true);
      expect(wrapper.find('.pokemon-card__details').exists()).toBe(true);
      expect(wrapper.find('.button-group').exists()).toBe(true);
    });

    it('should apply correct button modifier classes based on caught status', () => {
      const wrapperNotCaught = mountPokemonCard({ isCaught: false });
      const wrapperCaught = mountPokemonCard({ isCaught: true });

      expect(wrapperNotCaught.find('.button--primary').exists()).toBe(true);
      expect(wrapperNotCaught.find('.button--share').exists()).toBe(true);

      expect(wrapperCaught.find('.button--secondary').exists()).toBe(true);
      expect(wrapperCaught.find('.button--share').exists()).toBe(true);
    });

    it('should apply fade transition to share message', () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });
      const wrapper = mountPokemonCard();
      const transition = wrapper.findComponent({ name: 'transition' });

      expect(transition.exists()).toBe(true);
      expect(transition.attributes('name')).toBe('fade');
    });
  });
});
