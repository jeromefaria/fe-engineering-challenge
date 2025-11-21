import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ToolBar from './ToolBar.vue';

describe('ToolBar.vue', () => {
  it('renders the search input with default placeholder', () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '' }
    });
    const input = wrapper.find('[data-test="search-input"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('placeholder')).toBe('Search...');
  });

  it('renders the search input with custom placeholder', () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '', searchPlaceholder: 'Filter by name…' }
    });
    const input = wrapper.find('[data-test="search-input"]');
    expect(input.attributes('placeholder')).toBe('Filter by name…');
  });

  it('emits update:modelValue when input changes', async () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '' }
    });
    const input = wrapper.find('[data-test="search-input"]');
    await input.setValue('bulba');
    expect(wrapper.emitted()['update:modelValue'][0]).toEqual(['bulba']);
  });

  it('v-model binding works when parent updates value', async () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: 'ivysaur' }
    });
    const input = wrapper.find('[data-test="search-input"]');
    expect(input.element.value).toBe('ivysaur');
    // Simulate parent update
    await wrapper.setProps({ modelValue: 'bulbasaur' });
    expect(input.element.value).toBe('bulbasaur');
  });

  it('renders slot content', () => {
    const wrapper = mount(ToolBar, {
      props: { modelValue: '' },
      slots: {
        default: '<select class="toolbar-select"><option>Grass</option></select>'
      }
    });
    expect(wrapper.find('.toolbar-select').exists()).toBe(true);
    expect(wrapper.find('.toolbar-select').text()).toContain('Grass');
  });
});
