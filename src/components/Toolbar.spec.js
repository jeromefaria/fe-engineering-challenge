import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ToolBar from './ToolBar.vue';

describe('ToolBar.vue', () => {
  it('renders the search input with default placeholder', () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '', debounceMs: 0 }
    });
    const input = wrapper.find('[data-test="search-input"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('placeholder')).toBe('Search...');
  });

  it('renders the search input with custom placeholder', () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '', searchPlaceholder: 'Filter by name…', debounceMs: 0 }
    });
    const input = wrapper.find('[data-test="search-input"]');
    expect(input.attributes('placeholder')).toBe('Filter by name…');
  });

  it('emits update:modelValue when input changes', async () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '', debounceMs: 0 }
    });
    const input = wrapper.find('[data-test="search-input"]');
    await input.setValue('bulba');
    expect(wrapper.emitted()['update:modelValue'][0]).toEqual(['bulba']);
  });

  it('emits update:modelValue with debounce', async () => {
    vi.useFakeTimers();
    const wrapper = mount(ToolBar, {
      props: { modelValue: '', debounceMs: 300 }
    });
    const input = wrapper.find('[data-test="search-input"]');
    await input.setValue('bulba');

    // Should not have emitted yet
    expect(wrapper.emitted()['update:modelValue']).toBeUndefined();

    // Fast-forward time
    vi.advanceTimersByTime(300);

    // Now it should have emitted
    expect(wrapper.emitted()['update:modelValue'][0]).toEqual(['bulba']);

    vi.useRealTimers();
  });

  it('v-model binding works when parent updates value', async () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: 'ivysaur', debounceMs: 0 }
    });
    const input = wrapper.find('[data-test="search-input"]');
    expect(input.element.value).toBe('ivysaur');
    // Simulate parent update
    await wrapper.setProps({ modelValue: 'bulbasaur' });
    expect(input.element.value).toBe('bulbasaur');
  });

  it('renders slot content', () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '', debounceMs: 0 },
      slots: {
        default: '<select class="toolbar-select"><option>Grass</option></select>'
      }
    });
    expect(wrapper.find('.toolbar-select').exists()).toBe(true);
    expect(wrapper.find('.toolbar-select').text()).toContain('Grass');
  });
});
