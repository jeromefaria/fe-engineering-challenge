/**
 * 💾 Local Storage Utility
 * Generic helpers for localStorage operations with error handling
 *
 * @module utils/storage
 */

import { StorageError, logError } from './errors';

/**
 * 🔧 Create storage helper functions for a specific key
 * Provides save and load functions with automatic JSON parsing/stringifying
 *
 * @param {string} key - The localStorage key
 * @param {*} defaultValue - Default value to return if key doesn't exist or parsing fails
 * @param {boolean} useJSON - Whether to use JSON stringify/parse (default: true)
 * @returns {Object} Storage helper functions
 * @returns {Function} return.save - Save value to localStorage
 * @returns {Function} return.load - Load value from localStorage
 *
 * @example
 * const pokemonStorage = createStorageHelper('pokemon-data', []);
 * pokemonStorage.save([{ name: 'Pikachu' }]);
 * const pokemon = pokemonStorage.load(); // Returns [] if error or not found
 */
export const createStorageHelper = (key, defaultValue, useJSON = true) => ({
  /**
   * 💾 Save value to localStorage
   * Automatically stringifies the value if useJSON is true
   *
   * @param {*} value - Value to save
   */
  save: value => {
    try {
      // Use globalThis.localStorage for dynamic lookup (better for testing)
      const storage = globalThis.localStorage;
      const toStore = useJSON ? JSON.stringify(value) : value;
      storage.setItem(key, toStore);
    } catch (error) {
      const storageError = new StorageError(`Failed to save to localStorage (${key})`, error);
      logError(storageError, `storage.save(${key})`);
      // Don't throw - gracefully degrade by continuing without storage
    }
  },

  /**
   * 📖 Load value from localStorage
   * Automatically parses JSON if useJSON is true and handles errors
   *
   * @returns {*} Parsed value or defaultValue if error/not found
   */
  load: () => {
    try {
      // Use globalThis.localStorage for dynamic lookup (better for testing)
      const storage = globalThis.localStorage;
      const saved = storage.getItem(key);
      if (!saved) return defaultValue;
      return useJSON ? JSON.parse(saved) : saved;
    } catch (error) {
      const storageError = new StorageError(`Failed to load from localStorage (${key})`, error);
      logError(storageError, `storage.load(${key})`);
      return defaultValue;
    }
  }
});

/**
 * 🗑️ Remove item from localStorage
 *
 * @param {string} key - The localStorage key to remove
 */
export const removeFromStorage = key => {
  try {
    globalThis.localStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove from localStorage (${key}):`, error);
  }
};

/**
 * 🧹 Clear all localStorage
 */
export const clearAllStorage = () => {
  try {
    globalThis.localStorage.clear();
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
};
