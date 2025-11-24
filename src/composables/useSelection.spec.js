import { describe, it, expect } from 'vitest';
import { useSelection } from './useSelection';

describe('useSelection', () => {
  describe('Initialization', () => {
    it('initializes with empty selected items', () => {
      const { selectedItems } = useSelection();

      expect(selectedItems.value).toEqual([]);
    });

    it('returns selectedCount as 0 initially', () => {
      const { selectedCount } = useSelection();

      expect(selectedCount.value).toBe(0);
    });

    it('returns hasSelection as false initially', () => {
      const { hasSelection } = useSelection();

      expect(hasSelection.value).toBe(false);
    });

    it('returns all required functions', () => {
      const result = useSelection();

      expect(result.isSelected).toBeDefined();
      expect(result.toggleSelection).toBeDefined();
      expect(result.toggleSelectAll).toBeDefined();
      expect(result.clearSelection).toBeDefined();
      expect(result.selectItems).toBeDefined();
      expect(result.allSelected).toBeDefined();

      expect(typeof result.isSelected).toBe('function');
      expect(typeof result.toggleSelection).toBe('function');
      expect(typeof result.toggleSelectAll).toBe('function');
      expect(typeof result.clearSelection).toBe('function');
      expect(typeof result.selectItems).toBe('function');
      expect(typeof result.allSelected).toBe('function');
    });
  });

  describe('toggleSelection', () => {
    it('adds item to selection when not selected', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection('pikachu');

      expect(selectedItems.value).toContain('pikachu');
      expect(selectedItems.value.length).toBe(1);
    });

    it('removes item from selection when already selected', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection('pikachu');
      expect(selectedItems.value).toContain('pikachu');

      toggleSelection('pikachu');
      expect(selectedItems.value).not.toContain('pikachu');
      expect(selectedItems.value.length).toBe(0);
    });

    it('handles multiple items', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection('pikachu');
      toggleSelection('charizard');
      toggleSelection('bulbasaur');

      expect(selectedItems.value).toContain('pikachu');
      expect(selectedItems.value).toContain('charizard');
      expect(selectedItems.value).toContain('bulbasaur');
      expect(selectedItems.value.length).toBe(3);
    });

    it('removes specific item while keeping others', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection('pikachu');
      toggleSelection('charizard');
      toggleSelection('bulbasaur');

      toggleSelection('charizard');

      expect(selectedItems.value).toContain('pikachu');
      expect(selectedItems.value).not.toContain('charizard');
      expect(selectedItems.value).toContain('bulbasaur');
      expect(selectedItems.value.length).toBe(2);
    });
  });

  describe('isSelected', () => {
    it('returns false for non-selected item', () => {
      const { isSelected } = useSelection();

      expect(isSelected('pikachu')).toBe(false);
    });

    it('returns true for selected item', () => {
      const { isSelected, toggleSelection } = useSelection();

      toggleSelection('pikachu');

      expect(isSelected('pikachu')).toBe(true);
    });

    it('updates correctly when item is toggled', () => {
      const { isSelected, toggleSelection } = useSelection();

      toggleSelection('pikachu');
      expect(isSelected('pikachu')).toBe(true);

      toggleSelection('pikachu');
      expect(isSelected('pikachu')).toBe(false);
    });
  });

  describe('toggleSelectAll', () => {
    const items = [
      { name: 'pikachu', id: 25 },
      { name: 'charizard', id: 6 },
      { name: 'bulbasaur', id: 1 }
    ];

    it('selects all items when none are selected', () => {
      const { selectedItems, toggleSelectAll } = useSelection(item => item.name);

      toggleSelectAll(items);

      expect(selectedItems.value).toEqual(['pikachu', 'charizard', 'bulbasaur']);
    });

    it('deselects all items when all are selected', () => {
      const { selectedItems, toggleSelectAll } = useSelection(item => item.name);

      toggleSelectAll(items);
      expect(selectedItems.value.length).toBe(3);

      toggleSelectAll(items);
      expect(selectedItems.value).toEqual([]);
    });

    it('selects all items when some are selected', () => {
      const { selectedItems, toggleSelection, toggleSelectAll } = useSelection(item => item.name);

      toggleSelection('pikachu');
      expect(selectedItems.value).toEqual(['pikachu']);

      toggleSelectAll(items);
      expect(selectedItems.value).toEqual(['pikachu', 'charizard', 'bulbasaur']);
    });

    it('works with custom key extractor', () => {
      const { selectedItems, toggleSelectAll } = useSelection(item => item.id);

      toggleSelectAll(items);

      expect(selectedItems.value).toEqual([25, 6, 1]);
    });

    it('handles empty array', () => {
      const { selectedItems, toggleSelectAll } = useSelection();

      toggleSelectAll([]);

      expect(selectedItems.value).toEqual([]);
    });
  });

  describe('clearSelection', () => {
    it('clears all selected items', () => {
      const { selectedItems, toggleSelection, clearSelection } = useSelection();

      toggleSelection('pikachu');
      toggleSelection('charizard');
      toggleSelection('bulbasaur');
      expect(selectedItems.value.length).toBe(3);

      clearSelection();

      expect(selectedItems.value).toEqual([]);
    });

    it('works when selection is already empty', () => {
      const { selectedItems, clearSelection } = useSelection();

      clearSelection();

      expect(selectedItems.value).toEqual([]);
    });
  });

  describe('selectItems', () => {
    it('sets selection to provided items', () => {
      const { selectedItems, selectItems } = useSelection();

      selectItems(['pikachu', 'charizard']);

      expect(selectedItems.value).toEqual(['pikachu', 'charizard']);
    });

    it('replaces existing selection', () => {
      const { selectedItems, toggleSelection, selectItems } = useSelection();

      toggleSelection('bulbasaur');
      expect(selectedItems.value).toEqual(['bulbasaur']);

      selectItems(['pikachu', 'charizard']);

      expect(selectedItems.value).toEqual(['pikachu', 'charizard']);
      expect(selectedItems.value).not.toContain('bulbasaur');
    });

    it('handles empty array', () => {
      const { selectedItems, toggleSelection, selectItems } = useSelection();

      toggleSelection('pikachu');
      selectItems([]);

      expect(selectedItems.value).toEqual([]);
    });
  });

  describe('allSelected', () => {
    const items = [
      { name: 'pikachu', id: 25 },
      { name: 'charizard', id: 6 },
      { name: 'bulbasaur', id: 1 }
    ];

    it('returns false when no items are selected', () => {
      const { allSelected } = useSelection(item => item.name);

      expect(allSelected(items)).toBe(false);
    });

    it('returns false when some items are selected', () => {
      const { toggleSelection, allSelected } = useSelection(item => item.name);

      toggleSelection('pikachu');

      expect(allSelected(items)).toBe(false);
    });

    it('returns true when all items are selected', () => {
      const { toggleSelectAll, allSelected } = useSelection(item => item.name);

      toggleSelectAll(items);

      expect(allSelected(items)).toBe(true);
    });

    it('returns false for empty items array', () => {
      const { allSelected } = useSelection();

      expect(allSelected([])).toBe(false);
    });

    it('works with custom key extractor', () => {
      const { selectItems, allSelected } = useSelection(item => item.id);

      selectItems([25, 6, 1]);

      expect(allSelected(items)).toBe(true);
    });
  });

  describe('selectedCount', () => {
    it('returns 0 when no items selected', () => {
      const { selectedCount } = useSelection();

      expect(selectedCount.value).toBe(0);
    });

    it('returns correct count when items are selected', () => {
      const { selectedCount, toggleSelection } = useSelection();

      toggleSelection('pikachu');
      expect(selectedCount.value).toBe(1);

      toggleSelection('charizard');
      expect(selectedCount.value).toBe(2);

      toggleSelection('bulbasaur');
      expect(selectedCount.value).toBe(3);
    });

    it('updates when items are deselected', () => {
      const { selectedCount, toggleSelection } = useSelection();

      toggleSelection('pikachu');
      toggleSelection('charizard');
      expect(selectedCount.value).toBe(2);

      toggleSelection('pikachu');
      expect(selectedCount.value).toBe(1);
    });

    it('returns 0 after clearSelection', () => {
      const { selectedCount, toggleSelection, clearSelection } = useSelection();

      toggleSelection('pikachu');
      toggleSelection('charizard');
      expect(selectedCount.value).toBe(2);

      clearSelection();
      expect(selectedCount.value).toBe(0);
    });
  });

  describe('hasSelection', () => {
    it('returns false when no items selected', () => {
      const { hasSelection } = useSelection();

      expect(hasSelection.value).toBe(false);
    });

    it('returns true when at least one item is selected', () => {
      const { hasSelection, toggleSelection } = useSelection();

      toggleSelection('pikachu');

      expect(hasSelection.value).toBe(true);
    });

    it('returns false after clearing selection', () => {
      const { hasSelection, toggleSelection, clearSelection } = useSelection();

      toggleSelection('pikachu');
      expect(hasSelection.value).toBe(true);

      clearSelection();
      expect(hasSelection.value).toBe(false);
    });

    it('updates when last item is deselected', () => {
      const { hasSelection, toggleSelection } = useSelection();

      toggleSelection('pikachu');
      expect(hasSelection.value).toBe(true);

      toggleSelection('pikachu');
      expect(hasSelection.value).toBe(false);
    });
  });

  describe('Custom Key Extractor', () => {
    const items = [
      { name: 'pikachu', id: 25 },
      { name: 'charizard', id: 6 },
      { name: 'bulbasaur', id: 1 }
    ];

    it('uses custom key extractor for toggle', () => {
      const { selectedItems, toggleSelection } = useSelection(item => item.id);

      toggleSelection(25);
      toggleSelection(6);

      expect(selectedItems.value).toEqual([25, 6]);
    });

    it('uses custom key extractor for toggleSelectAll', () => {
      const { selectedItems, toggleSelectAll } = useSelection(item => item.id);

      toggleSelectAll(items);

      expect(selectedItems.value).toEqual([25, 6, 1]);
    });

    it('uses custom key extractor for isSelected', () => {
      const { toggleSelection, isSelected } = useSelection(item => item.id);

      toggleSelection(25);

      expect(isSelected(25)).toBe(true);
      expect(isSelected(6)).toBe(false);
    });

    it('works with complex object keys', () => {
      const { selectedItems, toggleSelection } = useSelection(item => item.user.id);

      toggleSelection('user1');
      toggleSelection('user2');

      expect(selectedItems.value).toEqual(['user1', 'user2']);
    });
  });

  describe('Default Key Extractor', () => {
    it('uses identity function by default', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection('item1');
      toggleSelection('item2');

      expect(selectedItems.value).toEqual(['item1', 'item2']);
    });

    it('works with primitive values', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection(1);
      toggleSelection(2);
      toggleSelection(3);

      expect(selectedItems.value).toEqual([1, 2, 3]);
    });
  });

  describe('Reactivity', () => {
    it('selectedCount updates reactively', () => {
      const { selectedCount, toggleSelection } = useSelection();

      expect(selectedCount.value).toBe(0);

      toggleSelection('item1');
      expect(selectedCount.value).toBe(1);

      toggleSelection('item2');
      expect(selectedCount.value).toBe(2);

      toggleSelection('item1');
      expect(selectedCount.value).toBe(1);
    });

    it('hasSelection updates reactively', () => {
      const { hasSelection, toggleSelection } = useSelection();

      expect(hasSelection.value).toBe(false);

      toggleSelection('item1');
      expect(hasSelection.value).toBe(true);

      toggleSelection('item1');
      expect(hasSelection.value).toBe(false);
    });

    it('allSelected updates reactively', () => {
      const items = ['a', 'b', 'c'];
      const { allSelected, toggleSelection } = useSelection();

      expect(allSelected(items)).toBe(false);

      toggleSelection('a');
      toggleSelection('b');
      expect(allSelected(items)).toBe(false);

      toggleSelection('c');
      expect(allSelected(items)).toBe(true);

      toggleSelection('a');
      expect(allSelected(items)).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('handles duplicate toggle calls', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection('item1');
      toggleSelection('item1');
      toggleSelection('item1');

      expect(selectedItems.value).toContain('item1');
      expect(selectedItems.value.length).toBe(1);
    });

    it('handles undefined/null items', () => {
      const { selectedItems, toggleSelection } = useSelection();

      toggleSelection(undefined);
      toggleSelection(null);

      expect(selectedItems.value).toContain(undefined);
      expect(selectedItems.value).toContain(null);
      expect(selectedItems.value.length).toBe(2);
    });

    it('handles numeric zero as item', () => {
      const { selectedItems, toggleSelection, isSelected } = useSelection();

      toggleSelection(0);

      expect(selectedItems.value).toContain(0);
      expect(isSelected(0)).toBe(true);
    });

    it('handles empty string as item', () => {
      const { selectedItems, toggleSelection, isSelected } = useSelection();

      toggleSelection('');

      expect(selectedItems.value).toContain('');
      expect(isSelected('')).toBe(true);
    });
  });
});
