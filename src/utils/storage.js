/**
 * Local Storage Utility
 * Generic helpers for localStorage operations with error handling
 *
 * @module utils/storage
 */

import { StorageError, logError } from './errors';

/**
 * Create storage helper functions for a specific key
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
  save: value => {
    try {
      const toStore = useJSON ? JSON.stringify(value) : value;
      globalThis.localStorage.setItem(key, toStore);
    } catch (error) {
      const storageError = new StorageError(`Failed to save to localStorage (${key})`, error);
      logError(storageError, `storage.save(${key})`);
    }
  },

  load: () => {
    try {
      const saved = globalThis.localStorage.getItem(key);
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
 * Remove item from localStorage
 *
 * @param {string} key - The localStorage key to remove
 */
export const removeFromStorage = key => {
  try {
    globalThis.localStorage.removeItem(key);
  } catch (error) {
    const storageError = new StorageError(`Failed to remove from localStorage (${key})`, error);
    logError(storageError, `storage.removeFromStorage(${key})`);
  }
};

export const clearAllStorage = () => {
  try {
    globalThis.localStorage.clear();
  } catch (error) {
    const storageError = new StorageError('Failed to clear localStorage', error);
    logError(storageError, 'storage.clearAllStorage');
  }
};
