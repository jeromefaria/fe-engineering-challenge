/**
 * 🧪 Progress Overview Component Tests
 * Tests for Pokédex progress tracking component
 */

import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ProgressOverview from './ProgressOverview.vue';

describe('ProgressOverview.vue', () => {
  describe('Rendering', () => {
    it('renders progress overview container', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-overview').exists()).toBe(true);
    });

    it('renders progress title', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-title').text()).toBe('Pokédex Progress');
    });

    it('renders caught count correctly', () => {
      const options = { props: { caughtCount: 12, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.count-caught').text()).toBe('12');
    });

    it('renders total count correctly', () => {
      const options = { props: { caughtCount: 12, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.count-total').text()).toBe('49');
    });

    it('renders separator between counts', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.count-separator').text()).toBe('/');
    });

    it('renders count label', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.count-label').text()).toBe('Pokémon caught');
    });

    it('renders progress bar container', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-bar-container').exists()).toBe(true);
    });

    it('renders progress bar fill', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-bar-fill').exists()).toBe(true);
    });

    it('renders percentage text', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('50%');
    });
  });

  describe('Percentage Calculation', () => {
    it('calculates 0% when no pokemon caught', () => {
      const options = { props: { caughtCount: 0, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('0%');
    });

    it('calculates 50% correctly', () => {
      const options = { props: { caughtCount: 25, totalCount: 50 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('50%');
    });

    it('calculates 100% when all pokemon caught', () => {
      const options = { props: { caughtCount: 49, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('100%');
    });

    it('rounds percentage to nearest integer', () => {
      const options = { props: { caughtCount: 1, totalCount: 3 } };
      const wrapper = mount(ProgressOverview, options);

      // 1/3 = 0.333... should round to 33%
      expect(wrapper.find('.progress-percentage').text()).toBe('33%');
    });

    it('rounds up at 0.5', () => {
      const options = { props: { caughtCount: 1, totalCount: 2 } };
      const wrapper = mount(ProgressOverview, options);

      // 1/2 = 0.5 should round to 50%
      expect(wrapper.find('.progress-percentage').text()).toBe('50%');
    });

    it('handles 0 total count without error', () => {
      const options = { props: { caughtCount: 0, totalCount: 0 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('0%');
    });
  });

  describe('Progress Bar Styling', () => {
    it('sets progress bar width to 0% when no pokemon caught', () => {
      const options = { props: { caughtCount: 0, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-fill');

      expect(progressBar.attributes('style')).toContain('width: 0%');
    });

    it('sets progress bar width to 50% when half caught', () => {
      const options = { props: { caughtCount: 25, totalCount: 50 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-fill');

      expect(progressBar.attributes('style')).toContain('width: 50%');
    });

    it('sets progress bar width to 100% when all caught', () => {
      const options = { props: { caughtCount: 49, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-fill');

      expect(progressBar.attributes('style')).toContain('width: 100%');
    });

    it('sets progress bar width correctly for partial progress', () => {
      const options = { props: { caughtCount: 10, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-fill');

      // 10/49 ≈ 20.4% rounds to 20%
      expect(progressBar.attributes('style')).toContain('width: 20%');
    });
  });

  describe('Accessibility', () => {
    it('has role="status" on container', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);
      const container = wrapper.find('.progress-overview');

      expect(container.attributes('role')).toBe('status');
    });

    it('has aria-live="polite" on container', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);
      const container = wrapper.find('.progress-overview');

      expect(container.attributes('aria-live')).toBe('polite');
    });

    it('has role="progressbar" on progress bar container', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-container');

      expect(progressBar.attributes('role')).toBe('progressbar');
    });

    it('has aria-valuenow with current percentage', () => {
      const options = { props: { caughtCount: 25, totalCount: 50 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-container');

      expect(progressBar.attributes('aria-valuenow')).toBe('50');
    });

    it('has aria-valuemin="0"', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-container');

      expect(progressBar.attributes('aria-valuemin')).toBe('0');
    });

    it('has aria-valuemax="100"', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);
      const progressBar = wrapper.find('.progress-bar-container');

      expect(progressBar.attributes('aria-valuemax')).toBe('100');
    });

    it('updates aria-valuenow when progress changes', async () => {
      const wrapper = mount(ProgressOverview, {
        props: { caughtCount: 5, totalCount: 10 }
      });
      const progressBar = wrapper.find('.progress-bar-container');

      expect(progressBar.attributes('aria-valuenow')).toBe('50');

      await wrapper.setProps({ caughtCount: 8, totalCount: 10 });

      expect(progressBar.attributes('aria-valuenow')).toBe('80');
    });
  });

  describe('Props Validation', () => {
    it('accepts valid caughtCount prop', () => {
      const options = { props: { caughtCount: 10, totalCount: 49 } };

      expect(() => mount(ProgressOverview, options)).not.toThrow();
    });

    it('accepts valid totalCount prop', () => {
      const options = { props: { caughtCount: 10, totalCount: 49 } };

      expect(() => mount(ProgressOverview, options)).not.toThrow();
    });

    it('requires caughtCount prop', () => {
      const options = { props: { totalCount: 49 } };

      // Vue will warn about missing required prop in console, but won't throw
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.exists()).toBe(true);
    });

    it('requires totalCount prop', () => {
      const options = { props: { caughtCount: 10 } };

      // Vue will warn about missing required prop in console, but won't throw
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.exists()).toBe(true);
    });

    it('caughtCount must be a number', () => {
      const wrapper = mount(ProgressOverview, {
        props: { caughtCount: 5, totalCount: 10 }
      });

      expect(typeof wrapper.props('caughtCount')).toBe('number');
    });

    it('totalCount must be a number', () => {
      const wrapper = mount(ProgressOverview, {
        props: { caughtCount: 5, totalCount: 10 }
      });

      expect(typeof wrapper.props('totalCount')).toBe('number');
    });
  });

  describe('Edge Cases', () => {
    it('handles zero caught and zero total', () => {
      const options = { props: { caughtCount: 0, totalCount: 0 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.count-caught').text()).toBe('0');
      expect(wrapper.find('.count-total').text()).toBe('0');
      expect(wrapper.find('.progress-percentage').text()).toBe('0%');
    });

    it('handles very large numbers', () => {
      const options = { props: { caughtCount: 1000, totalCount: 10000 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.count-caught').text()).toBe('1000');
      expect(wrapper.find('.count-total').text()).toBe('10000');
      expect(wrapper.find('.progress-percentage').text()).toBe('10%');
    });

    it('handles caught count equal to total count', () => {
      const options = { props: { caughtCount: 49, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('100%');
    });

    it('handles 1 out of very large total', () => {
      const options = { props: { caughtCount: 1, totalCount: 1000 } };
      const wrapper = mount(ProgressOverview, options);

      // 1/1000 = 0.1% rounds to 0%
      expect(wrapper.find('.progress-percentage').text()).toBe('0%');
    });

    it('handles fractional percentages correctly', () => {
      const options = { props: { caughtCount: 33, totalCount: 100 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('33%');
    });
  });

  describe('Reactivity', () => {
    it('updates display when caughtCount changes', async () => {
      const wrapper = mount(ProgressOverview, {
        props: { caughtCount: 5, totalCount: 10 }
      });

      expect(wrapper.find('.count-caught').text()).toBe('5');
      expect(wrapper.find('.progress-percentage').text()).toBe('50%');

      await wrapper.setProps({ caughtCount: 8 });

      expect(wrapper.find('.count-caught').text()).toBe('8');
      expect(wrapper.find('.progress-percentage').text()).toBe('80%');
    });

    it('updates display when totalCount changes', async () => {
      const wrapper = mount(ProgressOverview, {
        props: { caughtCount: 5, totalCount: 10 }
      });

      expect(wrapper.find('.count-total').text()).toBe('10');
      expect(wrapper.find('.progress-percentage').text()).toBe('50%');

      await wrapper.setProps({ totalCount: 20 });

      expect(wrapper.find('.count-total').text()).toBe('20');
      expect(wrapper.find('.progress-percentage').text()).toBe('25%');
    });

    it('updates display when both counts change', async () => {
      const wrapper = mount(ProgressOverview, {
        props: { caughtCount: 5, totalCount: 10 }
      });

      expect(wrapper.find('.progress-percentage').text()).toBe('50%');

      await wrapper.setProps({ caughtCount: 15, totalCount: 30 });

      expect(wrapper.find('.count-caught').text()).toBe('15');
      expect(wrapper.find('.count-total').text()).toBe('30');
      expect(wrapper.find('.progress-percentage').text()).toBe('50%');
    });

    it('updates progress bar width when percentage changes', async () => {
      const wrapper = mount(ProgressOverview, {
        props: { caughtCount: 5, totalCount: 10 }
      });
      const progressBar = wrapper.find('.progress-bar-fill');

      expect(progressBar.attributes('style')).toContain('width: 50%');

      await wrapper.setProps({ caughtCount: 3 });

      expect(progressBar.attributes('style')).toContain('width: 30%');
    });
  });

  describe('Visual Structure', () => {
    it('has correct component structure', () => {
      const options = { props: { caughtCount: 5, totalCount: 10 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-overview').exists()).toBe(true);
      expect(wrapper.find('.progress-header').exists()).toBe(true);
      expect(wrapper.find('.progress-count').exists()).toBe(true);
      expect(wrapper.find('.progress-bar-container').exists()).toBe(true);
      expect(wrapper.find('.progress-bar-fill').exists()).toBe(true);
    });

    it('displays counts in correct order', () => {
      const options = { props: { caughtCount: 12, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);
      const countContainer = wrapper.find('.progress-count');
      const html = countContainer.html();

      // Caught count should come before total count
      const caughtIndex = html.indexOf('12');
      const totalIndex = html.indexOf('49');

      expect(caughtIndex).toBeLessThan(totalIndex);
    });
  });

  describe('Different Progress Scenarios', () => {
    it('displays correctly at 0% progress', () => {
      const options = { props: { caughtCount: 0, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('0%');
      expect(wrapper.find('.progress-bar-fill').attributes('style')).toContain('width: 0%');
    });

    it('displays correctly at 25% progress', () => {
      const options = { props: { caughtCount: 12, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      // 12/49 ≈ 24.49% rounds to 24%
      expect(wrapper.find('.progress-percentage').text()).toBe('24%');
    });

    it('displays correctly at 50% progress', () => {
      const options = { props: { caughtCount: 25, totalCount: 50 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('50%');
    });

    it('displays correctly at 75% progress', () => {
      const options = { props: { caughtCount: 37, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      // 37/49 ≈ 75.51% rounds to 76%
      expect(wrapper.find('.progress-percentage').text()).toBe('76%');
    });

    it('displays correctly at 100% progress', () => {
      const options = { props: { caughtCount: 49, totalCount: 49 } };
      const wrapper = mount(ProgressOverview, options);

      expect(wrapper.find('.progress-percentage').text()).toBe('100%');
      expect(wrapper.find('.progress-bar-fill').attributes('style')).toContain('width: 100%');
    });
  });
});
