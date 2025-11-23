import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import ToolBar from './ToolBar.vue';

describe('ToolBar.vue', () => {
  it('renders the search input with default placeholder', () => {
    const options = { props: { modelValue: '', debounceMs: 0 } };
    const wrapper = mount(ToolBar, options);
    const input = wrapper.find('[data-test="search-input"]');

    expect(input.exists()).toBe(true);
    expect(input.attributes('placeholder')).toBe('Search...');
  });

  it('renders the search input with custom placeholder', () => {
    const options = {
      props: { modelValue: '', searchPlaceholder: 'Filter by name…', debounceMs: 0 }
    };
    const wrapper = mount(ToolBar, options);
    const input = wrapper.find('[data-test="search-input"]');

    expect(input.attributes('placeholder')).toBe('Filter by name…');
  });

  it('emits update:modelValue when input changes', async () => {
    const options = { props: { modelValue: '', debounceMs: 0 } };
    const wrapper = mount(ToolBar, options);
    const input = wrapper.find('[data-test="search-input"]');

    await input.setValue('bulba');

    expect(wrapper.emitted()['update:modelValue'][0]).toEqual(['bulba']);
  });

  it('emits update:modelValue with debounce', async () => {
    vi.useFakeTimers();
    const options = { props: { modelValue: '', debounceMs: 300 } };
    const wrapper = mount(ToolBar, options);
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
    const options = { props: { modelValue: 'ivysaur', debounceMs: 0 } };
    const wrapper = mount(ToolBar, options);
    const input = wrapper.find('[data-test="search-input"]');

    expect(input.element.value).toBe('ivysaur');

    // Simulate parent update
    await wrapper.setProps({ modelValue: 'bulbasaur' });

    expect(input.element.value).toBe('bulbasaur');
  });

  it('renders slot content', () => {
    const options = {
      props: { modelValue: '', debounceMs: 0 },
      slots: { default: '<select class="toolbar-select"><option>Grass</option></select>' }
    };
    const wrapper = mount(ToolBar, options);

    expect(wrapper.find('.toolbar-select').exists()).toBe(true);
    expect(wrapper.find('.toolbar-select').text()).toContain('Grass');
  });

  describe('View Toggle', () => {
    it('does not render view toggle by default', () => {
      const options = { props: { modelValue: '', debounceMs: 0 } };
      const wrapper = mount(ToolBar, options);

      expect(wrapper.find('.view-toggle').exists()).toBe(false);
      expect(wrapper.find('[data-test="view-grid-btn"]').exists()).toBe(false);
      expect(wrapper.find('[data-test="view-table-btn"]').exists()).toBe(false);
    });

    it('renders view toggle when showViewToggle is true', () => {
      const options = { props: { modelValue: '', debounceMs: 0, showViewToggle: true } };
      const wrapper = mount(ToolBar, options);

      expect(wrapper.find('.view-toggle').exists()).toBe(true);
      expect(wrapper.find('[data-test="view-grid-btn"]').exists()).toBe(true);
      expect(wrapper.find('[data-test="view-table-btn"]').exists()).toBe(true);
    });

    it('marks grid button as active when currentView is grid', () => {
      const options = {
        props: { modelValue: '', debounceMs: 0, showViewToggle: true, currentView: 'grid' }
      };
      const wrapper = mount(ToolBar, options);
      const gridBtn = wrapper.find('[data-test="view-grid-btn"]');
      const tableBtn = wrapper.find('[data-test="view-table-btn"]');

      expect(gridBtn.classes()).toContain('view-toggle__btn--active');
      expect(tableBtn.classes()).not.toContain('view-toggle__btn--active');
    });

    it('marks table button as active when currentView is table', () => {
      const options = {
        props: { modelValue: '', debounceMs: 0, showViewToggle: true, currentView: 'table' }
      };
      const wrapper = mount(ToolBar, options);
      const gridBtn = wrapper.find('[data-test="view-grid-btn"]');
      const tableBtn = wrapper.find('[data-test="view-table-btn"]');

      expect(gridBtn.classes()).not.toContain('view-toggle__btn--active');
      expect(tableBtn.classes()).toContain('view-toggle__btn--active');
    });

    it('emits view-change event when grid button is clicked', async () => {
      const options = {
        props: { modelValue: '', debounceMs: 0, showViewToggle: true, currentView: 'table' }
      };
      const wrapper = mount(ToolBar, options);
      const gridBtn = wrapper.find('[data-test="view-grid-btn"]');

      await gridBtn.trigger('click');

      expect(wrapper.emitted('view-change')).toBeTruthy();
      expect(wrapper.emitted('view-change')[0]).toEqual(['grid']);
    });

    it('emits view-change event when table button is clicked', async () => {
      const options = {
        props: { modelValue: '', debounceMs: 0, showViewToggle: true, currentView: 'grid' }
      };
      const wrapper = mount(ToolBar, options);
      const tableBtn = wrapper.find('[data-test="view-table-btn"]');

      await tableBtn.trigger('click');

      expect(wrapper.emitted('view-change')).toBeTruthy();
      expect(wrapper.emitted('view-change')[0]).toEqual(['table']);
    });

    it('has correct ARIA attributes for view toggle buttons', () => {
      const options = {
        props: { modelValue: '', debounceMs: 0, showViewToggle: true, currentView: 'grid' }
      };
      const wrapper = mount(ToolBar, options);
      const gridBtn = wrapper.find('[data-test="view-grid-btn"]');
      const tableBtn = wrapper.find('[data-test="view-table-btn"]');

      expect(gridBtn.attributes('aria-pressed')).toBe('true');
      expect(tableBtn.attributes('aria-pressed')).toBe('false');
      expect(gridBtn.attributes('aria-label')).toBe('Switch to grid view');
      expect(tableBtn.attributes('aria-label')).toBe('Switch to table view');
    });

    it('view toggle has correct role attribute', () => {
      const options = { props: { modelValue: '', debounceMs: 0, showViewToggle: true } };
      const wrapper = mount(ToolBar, options);
      const viewToggle = wrapper.find('.view-toggle');

      expect(viewToggle.attributes('role')).toBe('group');
      expect(viewToggle.attributes('aria-label')).toBe('View mode');
    });

    it('renders grid and table icons in buttons', () => {
      const options = { props: { modelValue: '', debounceMs: 0, showViewToggle: true } };
      const wrapper = mount(ToolBar, options);
      const gridBtn = wrapper.find('[data-test="view-grid-btn"]');
      const tableBtn = wrapper.find('[data-test="view-table-btn"]');

      expect(gridBtn.find('svg').exists()).toBe(true);
      expect(tableBtn.find('svg').exists()).toBe(true);
      expect(gridBtn.text()).toContain('Grid');
      expect(tableBtn.text()).toContain('Table');
    });
  });
});
