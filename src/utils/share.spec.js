/**
 * 🧪 Share Utility Tests
 * Comprehensive tests for Pokemon sharing functionality
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { generatePokemonShareText, generatePokemonShareUrl, sharePokemon } from './share';

// 🎮 Mock Pokemon data
const mockPokemon = {
  id: 1,
  name: 'bulbasaur',
  height: 7,
  weight: 69,
  types: [{ type: { name: 'grass' } }, { type: { name: 'poison' } }],
  stats: [
    { stat: { name: 'hp' }, base_stat: 45 },
    { stat: { name: 'attack' }, base_stat: 49 }
  ]
};

describe('share.js utility functions', () => {
  // ========================================
  // 🎮 generatePokemonShareText Tests
  // ========================================

  describe('generatePokemonShareText', () => {
    it('generates correct share text for not caught pokemon', () => {
      const text = generatePokemonShareText(mockPokemon, false);
      expect(text).toContain('🎮 Pokémon: BULBASAUR');
      expect(text).toContain('🔍 Not caught yet');
      expect(text).toContain('Height: 7');
      expect(text).toContain('Weight: 69');
      expect(text).toContain('Types: grass, poison');
      expect(text).toContain('HP: 45');
      expect(text).toContain('ATTACK: 49');
      expect(text).toContain('Shared from My Pokédex Tracker');
    });

    it('generates correct share text for caught pokemon', () => {
      const text = generatePokemonShareText(mockPokemon, true);
      expect(text).toContain('✅ Caught!');
      expect(text).not.toContain('🔍 Not caught yet');
    });

    it('defaults to not caught when isCaught is not provided', () => {
      const text = generatePokemonShareText(mockPokemon);
      expect(text).toContain('🔍 Not caught yet');
    });

    it('handles pokemon with no types', () => {
      const pokemonNoTypes = { ...mockPokemon, types: null };
      const text = generatePokemonShareText(pokemonNoTypes);
      expect(text).toContain('Types: Unknown');
    });

    it('handles pokemon with empty types array', () => {
      const pokemonEmptyTypes = { ...mockPokemon, types: [] };
      const text = generatePokemonShareText(pokemonEmptyTypes);
      expect(text).toContain('Types: Unknown');
    });

    it('handles pokemon with no stats', () => {
      const pokemonNoStats = { ...mockPokemon, stats: null };
      const text = generatePokemonShareText(pokemonNoStats);
      expect(text).not.toContain('HP:');
      expect(text).toContain('Height: 7');
    });

    it('handles pokemon with empty stats array', () => {
      const pokemonEmptyStats = { ...mockPokemon, stats: [] };
      const text = generatePokemonShareText(pokemonEmptyStats);
      expect(text).not.toContain('HP:');
    });

    it('formats stat names correctly', () => {
      const pokemonSpecialStats = {
        ...mockPokemon,
        stats: [
          { stat: { name: 'special-attack' }, base_stat: 65 },
          { stat: { name: 'special-defense' }, base_stat: 65 }
        ]
      };
      const text = generatePokemonShareText(pokemonSpecialStats);
      expect(text).toContain('SPECIAL-ATTACK: 65');
      expect(text).toContain('SPECIAL-DEFENSE: 65');
    });

    it('capitalizes pokemon name', () => {
      const text = generatePokemonShareText(mockPokemon);
      expect(text).toContain('BULBASAUR');
      expect(text).not.toContain('bulbasaur');
    });

    it('includes all emoji indicators', () => {
      const text = generatePokemonShareText(mockPokemon, true);
      expect(text).toContain('🎮');
      expect(text).toContain('✅');
      expect(text).toContain('📊');
    });

    // 🛡️ NEW: Input validation tests
    it('throws TypeError when pokemon is null', () => {
      expect(() => generatePokemonShareText(null)).toThrow(TypeError);
      expect(() => generatePokemonShareText(null)).toThrow('Invalid pokemon object');
    });

    it('throws TypeError when pokemon is undefined', () => {
      expect(() => generatePokemonShareText(undefined)).toThrow(TypeError);
      expect(() => generatePokemonShareText(undefined)).toThrow('Invalid pokemon object');
    });

    it('throws TypeError when pokemon is not an object', () => {
      expect(() => generatePokemonShareText('bulbasaur')).toThrow(TypeError);
      expect(() => generatePokemonShareText(123)).toThrow(TypeError);
      expect(() => generatePokemonShareText([])).toThrow(TypeError);
    });

    it('throws TypeError when pokemon has no name', () => {
      const pokemonNoName = { ...mockPokemon, name: undefined };
      expect(() => generatePokemonShareText(pokemonNoName)).toThrow(TypeError);
      expect(() => generatePokemonShareText(pokemonNoName)).toThrow('Pokemon must have a name');
    });

    it('accepts pokemon with empty string name', () => {
      const pokemonEmptyName = { ...mockPokemon, name: '' };
      expect(() => generatePokemonShareText(pokemonEmptyName)).toThrow(TypeError);
    });
  });

  // ========================================
  // 🔗 generatePokemonShareUrl Tests
  // ========================================

  describe('generatePokemonShareUrl', () => {
    it('generates URL with pokemon ID', () => {
      const url = generatePokemonShareUrl(mockPokemon);
      expect(url).toContain('/#/pokemon/1');
      expect(url).toContain(window.location.origin);
    });

    it('uses pokemon name as fallback when ID is missing', () => {
      const pokemonNoId = { ...mockPokemon, id: undefined, name: 'bulbasaur' };
      const url = generatePokemonShareUrl(pokemonNoId);
      expect(url).toContain('/#/pokemon/bulbasaur');
    });

    it('includes correct base URL', () => {
      const url = generatePokemonShareUrl(mockPokemon);
      expect(url).toMatch(/^https?:\/\//);
    });

    // 🛡️ NEW: Input validation tests
    it('throws TypeError when pokemon is null', () => {
      expect(() => generatePokemonShareUrl(null)).toThrow(TypeError);
      expect(() => generatePokemonShareUrl(null)).toThrow('Invalid pokemon object');
    });

    it('throws TypeError when pokemon is undefined', () => {
      expect(() => generatePokemonShareUrl(undefined)).toThrow(TypeError);
    });

    it('throws TypeError when pokemon is not an object', () => {
      expect(() => generatePokemonShareUrl('bulbasaur')).toThrow(TypeError);
      expect(() => generatePokemonShareUrl(123)).toThrow(TypeError);
    });
  });

  // ========================================
  // 📤 sharePokemon Tests
  // ========================================

  describe('sharePokemon', () => {
    beforeEach(() => {
      // 🎭 Mock navigator.share
      global.navigator.share = undefined;
      global.navigator.clipboard = undefined;
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    // 📱 Native Share API Tests
    describe('Native Share API', () => {
      it('uses native share when available', async () => {
        const mockShare = vi.fn().mockResolvedValue(undefined);
        global.navigator.share = mockShare;

        const result = await sharePokemon(mockPokemon, false);

        expect(mockShare).toHaveBeenCalledWith({
          title: 'Pokémon: bulbasaur',
          text: expect.stringContaining('BULBASAUR'),
          url: expect.stringContaining('/pokemon/1')
        });
        expect(result).toEqual({ success: true, method: 'native' });
      });

      it('passes caught status to share text', async () => {
        const mockShare = vi.fn().mockResolvedValue(undefined);
        global.navigator.share = mockShare;

        await sharePokemon(mockPokemon, true);

        expect(mockShare).toHaveBeenCalledWith(
          expect.objectContaining({
            text: expect.stringContaining('✅ Caught!')
          })
        );
      });

      it('handles user cancellation (AbortError)', async () => {
        const abortError = new Error('User cancelled');
        abortError.name = 'AbortError';
        global.navigator.share = vi.fn().mockRejectedValue(abortError);
        global.navigator.clipboard = {
          writeText: vi.fn().mockResolvedValue(undefined)
        };

        const result = await sharePokemon(mockPokemon);

        expect(result).toEqual({
          success: false,
          error: 'Share cancelled'
        });
      });

      it('falls back to clipboard when native share fails with other error', async () => {
        const otherError = new Error('Share failed');
        otherError.name = 'NotAllowedError';
        global.navigator.share = vi.fn().mockRejectedValue(otherError);
        global.navigator.clipboard = {
          writeText: vi.fn().mockResolvedValue(undefined)
        };

        const result = await sharePokemon(mockPokemon);

        expect(result).toEqual({ success: true, method: 'clipboard' });
        expect(global.navigator.clipboard.writeText).toHaveBeenCalled();
      });
    });

    // 📋 Clipboard Fallback Tests
    describe('Clipboard Fallback', () => {
      it('uses clipboard when native share is not available', async () => {
        const mockWriteText = vi.fn().mockResolvedValue(undefined);
        global.navigator.clipboard = { writeText: mockWriteText };

        const result = await sharePokemon(mockPokemon, false);

        expect(mockWriteText).toHaveBeenCalled();
        const copiedText = mockWriteText.mock.calls[0][0];
        expect(copiedText).toContain('BULBASAUR');
        expect(copiedText).toContain('/pokemon/1');
        expect(result).toEqual({ success: true, method: 'clipboard' });
      });

      it('includes both text and URL in clipboard', async () => {
        const mockWriteText = vi.fn().mockResolvedValue(undefined);
        global.navigator.clipboard = { writeText: mockWriteText };

        await sharePokemon(mockPokemon);

        const copiedText = mockWriteText.mock.calls[0][0];
        expect(copiedText).toContain('🎮 Pokémon');
        expect(copiedText).toContain('/#/pokemon/');
      });

      it('handles clipboard write failure', async () => {
        global.navigator.clipboard = {
          writeText: vi.fn().mockRejectedValue(new Error('Clipboard denied'))
        };

        const result = await sharePokemon(mockPokemon);

        expect(result).toEqual({
          success: false,
          error: 'Failed to copy to clipboard'
        });
      });
    });

    // ❌ Error Handling Tests
    describe('Error Handling', () => {
      it('gracefully handles missing both APIs', async () => {
        global.navigator.share = undefined;
        global.navigator.clipboard = undefined;

        const result = await sharePokemon(mockPokemon);

        expect(result.success).toBe(false);
        expect(result.error).toBe('Failed to copy to clipboard');
      });

      it('returns error object instead of throwing', async () => {
        global.navigator.share = undefined;
        global.navigator.clipboard = undefined;

        // Should not throw
        await expect(sharePokemon(mockPokemon)).resolves.toBeDefined();
      });

      // 🛡️ NEW: Input validation tests
      it('returns error for invalid pokemon object', async () => {
        const result = await sharePokemon(null);
        expect(result).toEqual({
          success: false,
          error: 'Invalid pokemon object'
        });
      });

      it('returns error for undefined pokemon', async () => {
        const result = await sharePokemon(undefined);
        expect(result).toEqual({
          success: false,
          error: 'Invalid pokemon object'
        });
      });

      it('returns error for non-object pokemon', async () => {
        const result = await sharePokemon('bulbasaur');
        expect(result).toEqual({
          success: false,
          error: 'Invalid pokemon object'
        });
      });
    });

    // 🔄 Integration Tests
    describe('Integration', () => {
      it('handles complete share flow with all data', async () => {
        const mockShare = vi.fn().mockResolvedValue(undefined);
        global.navigator.share = mockShare;

        const completePokemon = {
          id: 25,
          name: 'pikachu',
          height: 4,
          weight: 60,
          types: [{ type: { name: 'electric' } }],
          stats: [
            { stat: { name: 'hp' }, base_stat: 35 },
            { stat: { name: 'attack' }, base_stat: 55 },
            { stat: { name: 'defense' }, base_stat: 40 },
            { stat: { name: 'special-attack' }, base_stat: 50 },
            { stat: { name: 'special-defense' }, base_stat: 50 },
            { stat: { name: 'speed' }, base_stat: 90 }
          ]
        };

        const result = await sharePokemon(completePokemon, true);

        expect(result.success).toBe(true);
        expect(mockShare).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Pokémon: pikachu',
            text: expect.stringContaining('PIKACHU'),
            url: expect.stringContaining('/pokemon/25')
          })
        );
      });

      it('works with minimal pokemon data', async () => {
        const mockShare = vi.fn().mockResolvedValue(undefined);
        global.navigator.share = mockShare;

        const minimalPokemon = {
          name: 'ditto',
          height: 3,
          weight: 40
        };

        const result = await sharePokemon(minimalPokemon);

        expect(result.success).toBe(true);
        expect(mockShare).toHaveBeenCalled();
      });
    });
  });
});
