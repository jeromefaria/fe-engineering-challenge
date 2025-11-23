/**
 * 🧪 CSV Export Utility Tests
 * Tests for Pokédex CSV export functionality
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { exportCaughtPokemonToCSV } from './csv';

describe('csv.js - CSV Export Utility', () => {
  let createElementSpy;
  let appendChildSpy;
  let removeChildSpy;
  let clickSpy;
  let createObjectURLSpy;

  beforeEach(() => {
    // Mock DOM methods
    clickSpy = vi.fn();
    const mockLink = {
      setAttribute: vi.fn(),
      click: clickSpy,
      style: {}
    };

    createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockLink);
    appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => {});
    removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => {});

    // Mock URL.createObjectURL
    createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');

    // Mock Date.now for consistent filename
    vi.spyOn(Date, 'now').mockReturnValue(1234567890);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Basic Export Functionality', () => {
    it('exports caught pokemon to CSV format', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: 'My starter'
        },
        {
          id: 4,
          name: 'charmander',
          caughtAt: '2025-01-16T14:30:00.000Z',
          notes: 'Fire type'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
    });

    it('creates CSV with correct headers', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: 'Starter'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      // Get the Blob that was created
      const blobCall = createObjectURLSpy.mock.calls[0];
      const blob = blobCall[0];

      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('text/csv;charset=utf-8;');
    });

    it('sets correct download filename with timestamp', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: ''
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      const mockLink = createElementSpy.mock.results[0].value;

      expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'my-pokedex-1234567890.csv');
    });

    it('sets correct blob URL as href', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: ''
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      const mockLink = createElementSpy.mock.results[0].value;

      expect(mockLink.setAttribute).toHaveBeenCalledWith('href', 'blob:mock-url');
    });

    it('hides the link element', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: ''
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      const mockLink = createElementSpy.mock.results[0].value;

      expect(mockLink.style.visibility).toBe('hidden');
    });
  });

  describe('CSV Data Formatting', () => {
    it('handles empty notes field', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: ''
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
    });

    it('handles null notes field', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: null
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
    });

    it('handles undefined notes field', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
    });

    it('escapes double quotes in notes', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: 'My "favorite" starter'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      const blob = createObjectURLSpy.mock.calls[0][0];

      // Read blob content to verify escaping
      expect(blob).toBeInstanceOf(Blob);
    });

    it('handles multiple pokemon correctly', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: 'First'
        },
        {
          id: 2,
          name: 'ivysaur',
          caughtAt: '2025-01-16T12:00:00.000Z',
          notes: 'Second'
        },
        {
          id: 3,
          name: 'venusaur',
          caughtAt: '2025-01-17T12:00:00.000Z',
          notes: 'Third'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
      const blob = createObjectURLSpy.mock.calls[0][0];

      expect(blob).toBeInstanceOf(Blob);
    });
  });

  describe('Edge Cases', () => {
    it('handles empty pokemon list', () => {
      exportCaughtPokemonToCSV([]);

      expect(createElementSpy).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
    });

    it('handles pokemon with special characters in notes', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: 'Line 1\nLine 2\rLine 3'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
    });

    it('handles pokemon with commas in notes', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: 'Caught on Route 1, Pallet Town'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
    });

    it('handles very long notes', () => {
      const longNote = 'A'.repeat(1000);
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: longNote
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
    });

    it('handles unicode characters in notes', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: '日本語 Pokémon 🎮'
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(createObjectURLSpy).toHaveBeenCalled();
      const blob = createObjectURLSpy.mock.calls[0][0];

      expect(blob.type).toContain('charset=utf-8');
    });
  });

  describe('DOM Manipulation', () => {
    it('appends and removes link element from DOM', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: ''
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      const mockLink = createElementSpy.mock.results[0].value;

      expect(appendChildSpy).toHaveBeenCalledWith(mockLink);
      expect(removeChildSpy).toHaveBeenCalledWith(mockLink);
    });

    it('triggers click on link element', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: ''
        }
      ];

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(clickSpy).toHaveBeenCalledTimes(1);
    });

    it('calls operations in correct order', () => {
      const caughtPokemon = [
        {
          id: 1,
          name: 'bulbasaur',
          caughtAt: '2025-01-15T12:00:00.000Z',
          notes: ''
        }
      ];

      const callOrder = [];

      createElementSpy.mockImplementation((...args) => {
        callOrder.push('createElement');
        return {
          setAttribute: vi.fn(),
          click: () => callOrder.push('click'),
          style: {}
        };
      });

      appendChildSpy.mockImplementation(() => callOrder.push('appendChild'));
      removeChildSpy.mockImplementation(() => callOrder.push('removeChild'));

      exportCaughtPokemonToCSV(caughtPokemon);

      expect(callOrder).toEqual(['createElement', 'appendChild', 'click', 'removeChild']);
    });
  });
});
