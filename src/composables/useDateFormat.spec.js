/**
 * 🧪 Tests for useDateFormat Composable
 * Tests date formatting utilities
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { useDateFormat } from './useDateFormat';

describe('useDateFormat.js - Date Formatting Composable', () => {
  let dateFormatter;

  beforeEach(() => {
    dateFormatter = useDateFormat();
  });

  describe('Basic Functionality', () => {
    it('exports formatDate function', () => {
      expect(typeof dateFormatter.formatDate).toBe('function');
    });

    it('formats ISO date string correctly', () => {
      const result = dateFormatter.formatDate('2024-01-15T10:30:00Z');

      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('formats another ISO date string', () => {
      const result = dateFormatter.formatDate('2023-12-25T00:00:00Z');

      expect(result).toContain('Dec');
      expect(result).toContain('25');
      expect(result).toContain('2023');
    });

    it('handles different date formats', () => {
      const result = dateFormatter.formatDate('2024-03-01');

      expect(result).toContain('Mar');
      expect(result).toContain('1');
      expect(result).toContain('2024');
    });
  });

  describe('Edge Cases', () => {
    it('returns empty string for null', () => {
      const result = dateFormatter.formatDate(null);

      expect(result).toBe('');
    });

    it('returns empty string for undefined', () => {
      const result = dateFormatter.formatDate(undefined);

      expect(result).toBe('');
    });

    it('returns empty string for empty string', () => {
      const result = dateFormatter.formatDate('');

      expect(result).toBe('');
    });

    it('handles year boundaries correctly', () => {
      const result = dateFormatter.formatDate('2023-12-31T23:59:59Z');

      expect(result).toContain('Dec');
      expect(result).toContain('31');
      expect(result).toContain('2023');
    });

    it('handles leap year dates', () => {
      const result = dateFormatter.formatDate('2024-02-29T12:00:00Z');

      expect(result).toContain('Feb');
      expect(result).toContain('29');
      expect(result).toContain('2024');
    });
  });

  describe('Different Month Formats', () => {
    it('formats January correctly', () => {
      const result = dateFormatter.formatDate('2024-01-01');

      expect(result).toContain('Jan');
    });

    it('formats February correctly', () => {
      const result = dateFormatter.formatDate('2024-02-01');

      expect(result).toContain('Feb');
    });

    it('formats March correctly', () => {
      const result = dateFormatter.formatDate('2024-03-01');

      expect(result).toContain('Mar');
    });

    it('formats April correctly', () => {
      const result = dateFormatter.formatDate('2024-04-01');

      expect(result).toContain('Apr');
    });

    it('formats May correctly', () => {
      const result = dateFormatter.formatDate('2024-05-01');

      expect(result).toContain('May');
    });

    it('formats June correctly', () => {
      const result = dateFormatter.formatDate('2024-06-01');

      expect(result).toContain('Jun');
    });

    it('formats July correctly', () => {
      const result = dateFormatter.formatDate('2024-07-01');

      expect(result).toContain('Jul');
    });

    it('formats August correctly', () => {
      const result = dateFormatter.formatDate('2024-08-01');

      expect(result).toContain('Aug');
    });

    it('formats September correctly', () => {
      const result = dateFormatter.formatDate('2024-09-01');

      expect(result).toContain('Sep');
    });

    it('formats October correctly', () => {
      const result = dateFormatter.formatDate('2024-10-01');

      expect(result).toContain('Oct');
    });

    it('formats November correctly', () => {
      const result = dateFormatter.formatDate('2024-11-01');

      expect(result).toContain('Nov');
    });

    it('formats December correctly', () => {
      const result = dateFormatter.formatDate('2024-12-01');

      expect(result).toContain('Dec');
    });
  });

  describe('Various Date Ranges', () => {
    it('handles dates from different years', () => {
      const result2020 = dateFormatter.formatDate('2020-05-15');
      const result2025 = dateFormatter.formatDate('2025-05-15');

      expect(result2020).toContain('2020');
      expect(result2025).toContain('2025');
    });

    it('handles dates at start of month', () => {
      const result = dateFormatter.formatDate('2024-06-01T00:00:00Z');

      expect(result).toContain('Jun');
      expect(result).toContain('1');
    });

    it('handles dates at end of month', () => {
      const result = dateFormatter.formatDate('2024-06-30T12:00:00Z');

      // Date may vary due to timezone, so accept either Jun 30 or Jul 1
      expect(result).toMatch(/Jun|Jul/);
      expect(result).toContain('2024');
    });

    it('handles dates in the middle of the year', () => {
      const result = dateFormatter.formatDate('2024-07-15T12:00:00Z');

      expect(result).toContain('Jul');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });
  });

  describe('Timestamp Variations', () => {
    it('handles date with time component', () => {
      const result = dateFormatter.formatDate('2024-08-20T14:30:45Z');

      expect(result).toContain('Aug');
      expect(result).toContain('20');
      expect(result).toContain('2024');
    });

    it('handles date with milliseconds', () => {
      const result = dateFormatter.formatDate('2024-09-10T10:30:00.123Z');

      expect(result).toContain('Sep');
      expect(result).toContain('10');
      expect(result).toContain('2024');
    });

    it('handles date without time zone', () => {
      const result = dateFormatter.formatDate('2024-10-05T08:00:00');

      expect(result).toContain('Oct');
      expect(result).toContain('2024');
    });
  });
});
