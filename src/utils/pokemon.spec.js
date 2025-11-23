/**
 * 🧪 Tests for Pokémon Utility Functions
 * Tests Pokémon-related helper functions
 */

import { describe, it, expect } from 'vitest';
import { formatStatLabel } from './pokemon';

describe('pokemon.js - Pokémon Utility Functions', () => {
  describe('formatStatLabel', () => {
    it('formats hp stat correctly', () => {
      expect(formatStatLabel('hp')).toBe('HP');
    });

    it('formats attack stat correctly', () => {
      expect(formatStatLabel('attack')).toBe('Attack');
    });

    it('formats defense stat correctly', () => {
      expect(formatStatLabel('defense')).toBe('Defense');
    });

    it('formats special-attack stat correctly', () => {
      expect(formatStatLabel('special-attack')).toBe('Special Attack');
    });

    it('formats special-defense stat correctly', () => {
      expect(formatStatLabel('special-defense')).toBe('Special Defense');
    });

    it('formats speed stat correctly', () => {
      expect(formatStatLabel('speed')).toBe('Speed');
    });

    it('capitalizes unknown stat names', () => {
      expect(formatStatLabel('unknown-stat')).toBe('Unknown-stat');
    });

    it('capitalizes first letter of simple stat', () => {
      expect(formatStatLabel('power')).toBe('Power');
    });

    it('handles empty string', () => {
      expect(formatStatLabel('')).toBe('');
    });

    it('handles single character', () => {
      expect(formatStatLabel('a')).toBe('A');
    });

    it('handles already capitalized stat', () => {
      expect(formatStatLabel('Attack')).toBe('Attack');
    });

    it('preserves hyphens in unknown stats', () => {
      const result = formatStatLabel('custom-stat-name');
      expect(result).toBe('Custom-stat-name');
    });

    it('handles numeric stat names', () => {
      expect(formatStatLabel('1stat')).toBe('1stat');
    });
  });
});
