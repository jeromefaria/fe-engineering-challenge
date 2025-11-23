import { ref, computed } from 'vue';

/**
 * Composable for managing item selection with checkbox behavior
 * Supports individual and bulk selection/deselection
 *
 * @param {Function} getItemKey - Function to extract unique key from item (e.g., item => item.name)
 * @returns {Object} Selection state and handlers
 */
export function useSelection(getItemKey = item => item) {
  const selectedItems = ref([]);

  /**
   * Check if an item is currently selected
   * @param {*} itemKey - The unique key of the item
   * @returns {boolean} True if item is selected
   */
  const isSelected = itemKey => selectedItems.value.includes(itemKey);

  /**
   * Toggle selection of a single item
   * @param {*} itemKey - The unique key of the item to toggle
   */
  const toggleSelection = itemKey => {
    const index = selectedItems.value.indexOf(itemKey);
    if (index > -1) {
      selectedItems.value = [
        ...selectedItems.value.slice(0, index),
        ...selectedItems.value.slice(index + 1)
      ];
    } else {
      selectedItems.value = [...selectedItems.value, itemKey];
    }
  };

  /**
   * Toggle selection of all items
   * If all items are selected, deselects all. Otherwise, selects all.
   * @param {Array} items - Array of items to select/deselect
   */
  const toggleSelectAll = items => {
    selectedItems.value = selectedItems.value.length === items.length ? [] : items.map(getItemKey);
  };

  /**
   * Clear all selections
   */
  const clearSelection = () => (selectedItems.value = []);

  /**
   * Select specific items
   * @param {Array} itemKeys - Array of item keys to select
   */
  const selectItems = itemKeys => (selectedItems.value = [...itemKeys]);

  /**
   * Check if all items are selected
   * @param {Array} items - Array of items to check against
   * @returns {boolean} True if all items are selected
   */
  const allSelected = items => items.length > 0 && selectedItems.value.length === items.length;

  /**
   * Count of selected items
   */
  const selectedCount = computed(() => selectedItems.value.length);

  /**
   * Whether any items are selected
   */
  const hasSelection = computed(() => selectedItems.value.length > 0);

  return {
    selectedItems,
    selectedCount,
    hasSelection,
    isSelected,
    toggleSelection,
    toggleSelectAll,
    clearSelection,
    selectItems,
    allSelected
  };
}
