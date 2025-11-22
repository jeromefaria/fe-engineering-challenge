/**
 * 🧪 PokemonTable Component Tests
 * Comprehensive tests for PokemonTable component
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonTable from './PokemonTable.vue';
import * as shareModule from '@/utils/share';

// 🎮 Mock Pokemon data
const mockPokemonList = [
  {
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
      { stat: { name: 'special-attack' }, base_stat: 65 },
      { stat: { name: 'special-defense' }, base_stat: 65 },
      { stat: { name: 'speed' }, base_stat: 45 }
    ],
    caughtAt: '2025-01-15T12:00:00.000Z',
    notes: 'First catch!'
  },
  {
    id: 4,
    name: 'charmander',
    height: 6,
    weight: 85,
    sprites: {
      front_default: 'https://example.com/charmander.png'
    },
    types: [{ type: { name: 'fire' } }],
    stats: [
      { stat: { name: 'hp' }, base_stat: 39 },
      { stat: { name: 'attack' }, base_stat: 52 },
      { stat: { name: 'defense' }, base_stat: 43 },
      { stat: { name: 'special-attack' }, base_stat: 60 },
      { stat: { name: 'special-defense' }, base_stat: 50 },
      { stat: { name: 'speed' }, base_stat: 65 }
    ],
    caughtAt: '2025-01-16T14:30:00.000Z',
    notes: 'Fire starter'
  }
];

describe('PokemonTable', () => {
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
    it('renders table with correct structure', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      expect(wrapper.find('.pokemon-table').exists()).toBe(true);
      expect(wrapper.find('thead').exists()).toBe(true);
      expect(wrapper.find('tbody').exists()).toBe(true);
    });

    it('renders correct number of rows', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const rows = wrapper.findAll('tbody tr');
      expect(rows).toHaveLength(2);
    });

    it('renders pokemon names correctly', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const names = wrapper.findAll('.name-cell');
      expect(names[0].text()).toBe('bulbasaur');
      expect(names[1].text()).toBe('charmander');
    });

    it('renders pokemon images', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const images = wrapper.findAll('.pokemon-sprite');
      expect(images).toHaveLength(2);
      expect(images[0].attributes('src')).toBe('https://example.com/bulbasaur.png');
      expect(images[1].attributes('src')).toBe('https://example.com/charmander.png');
    });

    it('renders height and weight', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const statCells = wrapper.findAll('.stat-cell');
      expect(statCells[0].text()).toBe('7'); // height
      expect(statCells[1].text()).toBe('69'); // weight
    });

    it('renders types correctly', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const typesCells = wrapper.findAll('.types-cell');
      expect(typesCells[0].text()).toContain('grass');
      expect(typesCells[0].text()).toContain('poison');
      expect(typesCells[1].text()).toContain('fire');
    });

    it('renders all stats correctly', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const rows = wrapper.findAll('tbody tr');
      const firstRowCells = rows[0].findAll('.stat-cell');

      // height, weight, hp, attack, defense, sp.atk, sp.def, speed
      expect(firstRowCells[2].text()).toBe('45'); // HP
      expect(firstRowCells[3].text()).toBe('49'); // Attack
      expect(firstRowCells[4].text()).toBe('49'); // Defense
      expect(firstRowCells[5].text()).toBe('65'); // Sp. Atk
      expect(firstRowCells[6].text()).toBe('65'); // Sp. Def
      expect(firstRowCells[7].text()).toBe('45'); // Speed
    });

    it('renders placeholder image when sprite is missing', () => {
      const pokemonNoSprite = {
        ...mockPokemonList[0],
        sprites: { front_default: null }
      };

      const wrapper = mount(PokemonTable, {
        props: { pokemonList: [pokemonNoSprite], isCaught: false }
      });

      const image = wrapper.find('.pokemon-sprite');
      expect(image.attributes('src')).toContain('placeholder');
    });
  });

  // ========================================
  // 📅 Conditional Column Tests
  // ========================================

  describe('Conditional Columns', () => {
    it('shows checkbox column when showCheckboxes is true', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCheckboxes: true,
          selectedPokemonNames: []
        }
      });

      const headerCheckbox = wrapper.find('[data-test="select-all"]');
      expect(headerCheckbox.exists()).toBe(true);

      const checkboxes = wrapper.findAll('[data-test^="checkbox-"]');
      expect(checkboxes).toHaveLength(2);
    });

    it('hides checkbox column when showCheckboxes is false', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: false,
          showCheckboxes: false
        }
      });

      const headerCheckbox = wrapper.find('[data-test="select-all"]');
      expect(headerCheckbox.exists()).toBe(false);

      const checkboxes = wrapper.findAll('[data-test^="checkbox-"]');
      expect(checkboxes).toHaveLength(0);
    });

    it('shows caught at column when showCaughtAt is true', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCaughtAt: true
        }
      });

      const headerCells = wrapper.findAll('th');
      const caughtAtHeader = headerCells.find(th => th.text() === 'Caught At');
      expect(caughtAtHeader).toBeDefined();

      const dateCells = wrapper.findAll('.date-cell');
      expect(dateCells).toHaveLength(2);
      expect(dateCells[0].text()).toBe('Jan 15, 2025');
    });

    it('hides caught at column when showCaughtAt is false', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: false,
          showCaughtAt: false
        }
      });

      const dateCells = wrapper.findAll('.date-cell');
      expect(dateCells).toHaveLength(0);
    });

    it('shows notes column when showNotes is true', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showNotes: true
        }
      });

      const headerCells = wrapper.findAll('th');
      const notesHeader = headerCells.find(th => th.text() === 'Notes');
      expect(notesHeader).toBeDefined();

      const notesInputs = wrapper.findAll('.notes-input');
      expect(notesInputs).toHaveLength(2);
      expect(notesInputs[0].element.value).toBe('First catch!');
    });

    it('hides notes column when showNotes is false', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: false,
          showNotes: false
        }
      });

      const notesInputs = wrapper.findAll('.notes-input');
      expect(notesInputs).toHaveLength(0);
    });
  });

  // ========================================
  // 🎯 Interaction Tests
  // ========================================

  describe('Interactions', () => {
    it('emits catch event when catch button is clicked', async () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const catchButton = wrapper.find('[data-test="catch-bulbasaur"]');
      await catchButton.trigger('click');

      expect(wrapper.emitted('catch')).toBeTruthy();
      expect(wrapper.emitted('catch')[0][0]).toEqual(mockPokemonList[0]);
    });

    it('emits release event when release button is clicked', async () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: true }
      });

      const releaseButton = wrapper.find('[data-test="release-bulbasaur"]');
      await releaseButton.trigger('click');

      expect(wrapper.emitted('release')).toBeTruthy();
      expect(wrapper.emitted('release')[0][0]).toBe('bulbasaur');
    });

    it('shows catch button when isCaught is false', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const catchButton = wrapper.find('[data-test="catch-bulbasaur"]');
      const releaseButton = wrapper.find('[data-test="release-bulbasaur"]');

      expect(catchButton.exists()).toBe(true);
      expect(releaseButton.exists()).toBe(false);
    });

    it('shows release button when isCaught is true', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: true }
      });

      const catchButton = wrapper.find('[data-test="catch-bulbasaur"]');
      const releaseButton = wrapper.find('[data-test="release-bulbasaur"]');

      expect(catchButton.exists()).toBe(false);
      expect(releaseButton.exists()).toBe(true);
    });

    it('emits toggle-selection when checkbox is clicked', async () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCheckboxes: true,
          selectedPokemonNames: []
        }
      });

      const checkbox = wrapper.find('[data-test="checkbox-bulbasaur"]');
      await checkbox.trigger('change');

      expect(wrapper.emitted('toggle-selection')).toBeTruthy();
      expect(wrapper.emitted('toggle-selection')[0][0]).toBe('bulbasaur');
    });

    it('emits toggle-select-all when header checkbox is clicked', async () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCheckboxes: true,
          selectedPokemonNames: []
        }
      });

      const selectAllCheckbox = wrapper.find('[data-test="select-all"]');
      await selectAllCheckbox.trigger('change');

      expect(wrapper.emitted('toggle-select-all')).toBeTruthy();
    });

    it('checks select-all checkbox when all items are selected', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCheckboxes: true,
          selectedPokemonNames: ['bulbasaur', 'charmander']
        }
      });

      const selectAllCheckbox = wrapper.find('[data-test="select-all"]');
      expect(selectAllCheckbox.element.checked).toBe(true);
    });

    it('unchecks select-all checkbox when not all items are selected', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCheckboxes: true,
          selectedPokemonNames: ['bulbasaur']
        }
      });

      const selectAllCheckbox = wrapper.find('[data-test="select-all"]');
      expect(selectAllCheckbox.element.checked).toBe(false);
    });

    it('checks individual checkboxes based on selectedPokemonNames', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCheckboxes: true,
          selectedPokemonNames: ['bulbasaur']
        }
      });

      const bulbasaurCheckbox = wrapper.find('[data-test="checkbox-bulbasaur"]');
      const charmanderCheckbox = wrapper.find('[data-test="checkbox-charmander"]');

      expect(bulbasaurCheckbox.element.checked).toBe(true);
      expect(charmanderCheckbox.element.checked).toBe(false);
    });

    it('emits update-notes when notes input loses focus', async () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showNotes: true
        }
      });

      const notesInput = wrapper.find('[data-test="notes-bulbasaur"]');
      await notesInput.setValue('Updated notes');
      await notesInput.trigger('blur');

      expect(wrapper.emitted('update-notes')).toBeTruthy();
      expect(wrapper.emitted('update-notes')[0][0]).toBe('bulbasaur');
      expect(wrapper.emitted('update-notes')[0][1]).toBe('Updated notes');
    });
  });

  // ========================================
  // 🔗 Share Functionality Tests
  // ========================================

  describe('Share Functionality', () => {
    it('calls sharePokemon when share button is clicked', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: true }
      });

      const shareButton = wrapper.find('[data-test="share-bulbasaur"]');
      await shareButton.trigger('click');

      expect(sharePokemonSpy).toHaveBeenCalledWith(mockPokemonList[0], true);
    });

    it('shows success message after successful share', async () => {
      sharePokemonSpy.mockResolvedValue({ success: true, method: 'native' });

      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: true }
      });

      const shareButton = wrapper.find('[data-test="share-bulbasaur"]');
      await shareButton.trigger('click');

      await wrapper.vm.$nextTick();

      const shareMessage = wrapper.find('.share-message.success');
      expect(shareMessage.exists()).toBe(true);
    });

    it('shows error message after failed share', async () => {
      sharePokemonSpy.mockResolvedValue({
        success: false,
        error: 'Share failed'
      });

      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: true }
      });

      const shareButton = wrapper.find('[data-test="share-bulbasaur"]');
      await shareButton.trigger('click');

      await wrapper.vm.$nextTick();

      const shareMessage = wrapper.find('.share-message.error');
      expect(shareMessage.exists()).toBe(true);
    });
  });

  // ========================================
  // 📊 Stats Display Tests
  // ========================================

  describe('Stats Display', () => {
    it('displays dash for missing stats', () => {
      const pokemonNoStats = {
        ...mockPokemonList[0],
        stats: []
      };

      const wrapper = mount(PokemonTable, {
        props: { pokemonList: [pokemonNoStats], isCaught: false }
      });

      const statCells = wrapper.findAll('.stat-cell');
      // Skip height and weight (first two), check HP
      expect(statCells[2].text()).toBe('-');
    });

    it('formats date correctly', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          showCaughtAt: true
        }
      });

      const dateCells = wrapper.findAll('.date-cell');
      expect(dateCells[0].text()).toMatch(/Jan 15, 2025/);
    });

    it('shows dash for missing caught date', () => {
      const pokemonNoDate = {
        ...mockPokemonList[0],
        caughtAt: null
      };

      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: [pokemonNoDate],
          isCaught: true,
          showCaughtAt: true
        }
      });

      const dateCell = wrapper.find('.date-cell');
      expect(dateCell.text()).toBe('-');
    });
  });

  // ========================================
  // 🎭 Edge Cases
  // ========================================

  describe('Edge Cases', () => {
    it('handles empty pokemon list', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: [], isCaught: false }
      });

      const rows = wrapper.findAll('tbody tr');
      expect(rows).toHaveLength(0);
    });

    it('handles pokemon with no types', () => {
      const pokemonNoTypes = {
        ...mockPokemonList[0],
        types: []
      };

      const wrapper = mount(PokemonTable, {
        props: { pokemonList: [pokemonNoTypes], isCaught: false }
      });

      const typeCell = wrapper.find('.types-cell');
      expect(typeCell.text()).toBe('');
    });

    it('has correct ARIA labels for accessibility', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: false,
          showCheckboxes: true,
          selectedPokemonNames: []
        }
      });

      const selectAllCheckbox = wrapper.find('[data-test="select-all"]');
      expect(selectAllCheckbox.attributes('aria-label')).toBe('Select all Pokemon');

      const bulbasaurCheckbox = wrapper.find('[data-test="checkbox-bulbasaur"]');
      expect(bulbasaurCheckbox.attributes('aria-label')).toBe('Select bulbasaur');

      const catchButton = wrapper.find('[data-test="catch-bulbasaur"]');
      expect(catchButton.attributes('aria-label')).toBe('Catch bulbasaur');
    });

    it('sets table role attribute', () => {
      const wrapper = mount(PokemonTable, {
        props: { pokemonList: mockPokemonList, isCaught: false }
      });

      const table = wrapper.find('.pokemon-table');
      expect(table.attributes('role')).toBe('table');
    });
  });

  // ========================================
  // 🎯 Caught Pokemon Map Tests
  // ========================================

  describe('Caught Pokemon Map', () => {
    it('shows catch button for uncaught pokemon when using caughtPokemonMap', () => {
      const caughtMap = {
        charmander: { name: 'charmander' }
      };

      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          caughtPokemonMap: caughtMap
        }
      });

      const bulbasaurCatchBtn = wrapper.find('[data-test="catch-bulbasaur"]');
      const charmanderReleaseBtn = wrapper.find('[data-test="release-charmander"]');

      expect(bulbasaurCatchBtn.exists()).toBe(true);
      expect(charmanderReleaseBtn.exists()).toBe(true);
    });

    it('shows release button for caught pokemon when using caughtPokemonMap', () => {
      const caughtMap = {
        bulbasaur: { name: 'bulbasaur' }
      };

      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          caughtPokemonMap: caughtMap
        }
      });

      const bulbasaurReleaseBtn = wrapper.find('[data-test="release-bulbasaur"]');
      const charmanderCatchBtn = wrapper.find('[data-test="catch-charmander"]');

      expect(bulbasaurReleaseBtn.exists()).toBe(true);
      expect(charmanderCatchBtn.exists()).toBe(true);
    });

    it('handles mixed caught/uncaught status correctly', () => {
      const caughtMap = {
        bulbasaur: { name: 'bulbasaur' }
      };

      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          caughtPokemonMap: caughtMap
        }
      });

      const bulbasaurCatch = wrapper.find('[data-test="catch-bulbasaur"]');
      const bulbasaurRelease = wrapper.find('[data-test="release-bulbasaur"]');
      const charmanderCatch = wrapper.find('[data-test="catch-charmander"]');
      const charmanderRelease = wrapper.find('[data-test="release-charmander"]');

      expect(bulbasaurCatch.exists()).toBe(false);
      expect(bulbasaurRelease.exists()).toBe(true);
      expect(charmanderCatch.exists()).toBe(true);
      expect(charmanderRelease.exists()).toBe(false);
    });

    it('falls back to isCaught prop when caughtPokemonMap is empty', () => {
      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: true,
          caughtPokemonMap: {}
        }
      });

      const bulbasaurRelease = wrapper.find('[data-test="release-bulbasaur"]');
      const charmanderRelease = wrapper.find('[data-test="release-charmander"]');

      expect(bulbasaurRelease.exists()).toBe(true);
      expect(charmanderRelease.exists()).toBe(true);
    });

    it('prioritizes caughtPokemonMap over isCaught when both are provided', () => {
      const caughtMap = {
        bulbasaur: { name: 'bulbasaur' }
      };

      const wrapper = mount(PokemonTable, {
        props: {
          pokemonList: mockPokemonList,
          isCaught: false,
          caughtPokemonMap: caughtMap
        }
      });

      const bulbasaurRelease = wrapper.find('[data-test="release-bulbasaur"]');
      const charmanderCatch = wrapper.find('[data-test="catch-charmander"]');

      expect(bulbasaurRelease.exists()).toBe(true);
      expect(charmanderCatch.exists()).toBe(true);
    });
  });
});
