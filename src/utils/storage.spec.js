/**
 * 🧪 Tests for Storage Utility Functions
 * Tests localStorage wrapper with error handling
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createStorageHelper, removeFromStorage, clearAllStorage } from './storage';

describe('storage.js - Storage Utility Functions', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    localStorage.clear();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    consoleErrorSpy.mockRestore();
  });

  describe('createStorageHelper - Basic Functionality', () => {
    it('creates storage helper with save and load methods', () => {
      const helper = createStorageHelper('test-key');

      expect(helper).toHaveProperty('save');
      expect(helper).toHaveProperty('load');
      expect(typeof helper.save).toBe('function');
      expect(typeof helper.load).toBe('function');
    });

    it('saves and loads string data', () => {
      const helper = createStorageHelper('test-string', '');

      helper.save('Hello World');
      const result = helper.load();

      expect(result).toBe('Hello World');
    });

    it('saves and loads object data', () => {
      const helper = createStorageHelper('test-object', {});
      const data = { name: 'Pikachu', level: 25 };

      helper.save(data);
      const result = helper.load();

      expect(result).toEqual(data);
    });

    it('saves and loads array data', () => {
      const helper = createStorageHelper('test-array', []);
      const data = [1, 2, 3, 4, 5];

      helper.save(data);
      const result = helper.load();

      expect(result).toEqual(data);
    });

    it('saves and loads boolean data', () => {
      const helper = createStorageHelper('test-boolean', false);

      helper.save(true);
      const result = helper.load();

      expect(result).toBe(true);
    });

    it('saves and loads number data', () => {
      const helper = createStorageHelper('test-number', 0);

      helper.save(42);
      const result = helper.load();

      expect(result).toBe(42);
    });

    it('saves and loads null data', () => {
      const helper = createStorageHelper('test-null', 'default');

      helper.save(null);
      const result = helper.load();

      expect(result).toBe(null);
    });
  });

  describe('Default Values', () => {
    it('returns default value when key does not exist', () => {
      const helper = createStorageHelper('nonexistent-key', 'default-value');

      const result = helper.load();

      expect(result).toBe('default-value');
    });

    it('returns default array when key does not exist', () => {
      const helper = createStorageHelper('nonexistent-array', []);

      const result = helper.load();

      expect(result).toEqual([]);
    });

    it('returns default object when key does not exist', () => {
      const helper = createStorageHelper('nonexistent-object', { default: true });

      const result = helper.load();

      expect(result).toEqual({ default: true });
    });

    it('returns undefined as default when not specified', () => {
      const helper = createStorageHelper('test-key');

      const result = helper.load();

      expect(result).toBeUndefined();
    });
  });

  describe('Complex Data Structures', () => {
    it('handles nested objects', () => {
      const helper = createStorageHelper('nested-object', {});
      const data = {
        pokemon: {
          name: 'Charizard',
          stats: {
            hp: 78,
            attack: 84
          }
        }
      };

      helper.save(data);
      const result = helper.load();

      expect(result).toEqual(data);
    });

    it('handles arrays of objects', () => {
      const helper = createStorageHelper('array-of-objects', []);
      const data = [
        { name: 'Bulbasaur', id: 1 },
        { name: 'Ivysaur', id: 2 },
        { name: 'Venusaur', id: 3 }
      ];

      helper.save(data);
      const result = helper.load();

      expect(result).toEqual(data);
    });

    it('handles mixed type arrays', () => {
      const helper = createStorageHelper('mixed-array', []);
      const data = [1, 'string', true, null, { key: 'value' }];

      helper.save(data);
      const result = helper.load();

      expect(result).toEqual(data);
    });
  });

  describe('Non-JSON Mode', () => {
    it('saves and loads plain strings without JSON', () => {
      const helper = createStorageHelper('plain-string', '', false);

      helper.save('Hello World');
      const result = helper.load();

      expect(result).toBe('Hello World');
    });

    it('returns default value for missing key in non-JSON mode', () => {
      const helper = createStorageHelper('missing-key', 'default', false);

      const result = helper.load();

      expect(result).toBe('default');
    });

    it('does not parse JSON in non-JSON mode', () => {
      const helper = createStorageHelper('no-parse', '', false);

      helper.save('{"not": "parsed"}');
      const result = helper.load();

      expect(result).toBe('{"not": "parsed"}');
      expect(typeof result).toBe('string');
    });
  });

  describe('Error Handling - Save', () => {
    it('handles localStorage setItem errors gracefully', () => {
      const helper = createStorageHelper('test-key', null);

      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      helper.save({ data: 'test' });

      expect(consoleErrorSpy).toHaveBeenCalled();

      Storage.prototype.setItem.mockRestore();
    });

    it('does not throw when save fails', () => {
      const helper = createStorageHelper('test-key', null);

      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      expect(() => {
        helper.save({ data: 'test' });
      }).not.toThrow();

      Storage.prototype.setItem.mockRestore();
    });

    it('logs error when save fails', () => {
      const helper = createStorageHelper('test-key', null);

      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      helper.save({ data: 'test' });

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          name: 'StorageError'
        })
      );

      Storage.prototype.setItem.mockRestore();
    });
  });

  describe('Error Handling - Load', () => {
    it('returns default value when load fails', () => {
      const helper = createStorageHelper('test-key', 'default-value');

      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      const result = helper.load();

      expect(result).toBe('default-value');

      Storage.prototype.getItem.mockRestore();
    });

    it('handles JSON parse errors', () => {
      const helper = createStorageHelper('test-key', []);

      localStorage.setItem('test-key', 'invalid-json{');

      const result = helper.load();

      expect(result).toEqual([]);
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('logs error when load fails', () => {
      const helper = createStorageHelper('test-key', null);

      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      helper.load();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          name: 'StorageError'
        })
      );

      Storage.prototype.getItem.mockRestore();
    });
  });

  describe('Multiple Storage Helpers', () => {
    it('manages multiple keys independently', () => {
      const helper1 = createStorageHelper('key1', '');
      const helper2 = createStorageHelper('key2', '');

      helper1.save('value1');
      helper2.save('value2');

      expect(helper1.load()).toBe('value1');
      expect(helper2.load()).toBe('value2');
    });

    it('does not interfere with other keys', () => {
      const helper1 = createStorageHelper('pokemon', []);
      const helper2 = createStorageHelper('settings', {});

      helper1.save([{ name: 'Pikachu' }]);
      helper2.save({ theme: 'dark' });

      expect(helper1.load()).toEqual([{ name: 'Pikachu' }]);
      expect(helper2.load()).toEqual({ theme: 'dark' });
    });
  });

  describe('removeFromStorage', () => {
    it('removes item from localStorage', () => {
      localStorage.setItem('test-key', 'test-value');

      removeFromStorage('test-key');

      expect(localStorage.getItem('test-key')).toBeNull();
    });

    it('does not error when removing non-existent key', () => {
      expect(() => {
        removeFromStorage('nonexistent-key');
      }).not.toThrow();
    });

    it('handles errors gracefully', () => {
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      expect(() => {
        removeFromStorage('test-key');
      }).not.toThrow();

      expect(consoleErrorSpy).toHaveBeenCalled();

      Storage.prototype.removeItem.mockRestore();
    });
  });

  describe('clearAllStorage', () => {
    it('clears all localStorage items', () => {
      localStorage.setItem('key1', 'value1');
      localStorage.setItem('key2', 'value2');
      localStorage.setItem('key3', 'value3');

      clearAllStorage();

      expect(localStorage.length).toBe(0);
    });

    it('handles errors gracefully', () => {
      vi.spyOn(Storage.prototype, 'clear').mockImplementation(() => {
        throw new Error('Storage error');
      });

      expect(() => {
        clearAllStorage();
      }).not.toThrow();

      expect(consoleErrorSpy).toHaveBeenCalled();

      Storage.prototype.clear.mockRestore();
    });
  });

  describe('Overwriting Data', () => {
    it('overwrites existing data', () => {
      const helper = createStorageHelper('test-key', '');

      helper.save('first-value');
      helper.save('second-value');

      expect(helper.load()).toBe('second-value');
    });

    it('overwrites with different data types', () => {
      const helper = createStorageHelper('test-key', null);

      helper.save('string');
      helper.save(123);
      expect(helper.load()).toBe(123);

      helper.save({ object: true });
      expect(helper.load()).toEqual({ object: true });

      helper.save(['array']);
      expect(helper.load()).toEqual(['array']);
    });
  });
});
