import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger, LOG_LEVELS } from './logger';

describe('logger.js - Structured Logger Utility', () => {
  let consoleLogSpy;
  let consoleWarnSpy;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('Logger Methods', () => {
    it('should have debug method', () => {
      expect(logger.debug).toBeDefined();
      expect(typeof logger.debug).toBe('function');
    });

    it('should have info method', () => {
      expect(logger.info).toBeDefined();
      expect(typeof logger.info).toBe('function');
    });

    it('should have warn method', () => {
      expect(logger.warn).toBeDefined();
      expect(typeof logger.warn).toBe('function');
    });

    it('should have error method', () => {
      expect(logger.error).toBeDefined();
      expect(typeof logger.error).toBe('function');
    });
  });

  describe('Logging Output', () => {
    it('should log debug messages with correct format', () => {
      logger.debug('Test message', 'TestContext');

      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];

      expect(logCall[0]).toContain('[DEBUG]');
      expect(logCall[0]).toContain('[TestContext]');
      expect(logCall[1]).toBe('Test message');
    });

    it('should log info messages with correct format', () => {
      logger.info('Info message', 'InfoContext');

      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];

      expect(logCall[0]).toContain('[INFO]');
      expect(logCall[0]).toContain('[InfoContext]');
      expect(logCall[1]).toBe('Info message');
    });

    it('should log warn messages with correct format', () => {
      logger.warn('Warning message', 'WarnContext');

      expect(consoleWarnSpy).toHaveBeenCalled();
      const warnCall = consoleWarnSpy.mock.calls[0];

      expect(warnCall[0]).toContain('[WARN]');
      expect(warnCall[0]).toContain('[WarnContext]');
      expect(warnCall[1]).toBe('Warning message');
    });

    it('should log without context when context is empty', () => {
      logger.info('No context message');

      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];

      expect(logCall[0]).toBe('[INFO]');
      expect(logCall[1]).toBe('No context message');
    });

    it('should include data when provided', () => {
      const testData = { count: 5, items: ['a', 'b'] };

      logger.debug('With data', 'DataContext', testData);

      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];

      expect(logCall[0]).toContain('[DEBUG]');
      expect(logCall[0]).toContain('[DataContext]');
      expect(logCall[1]).toBe('With data');
      expect(logCall[2]).toEqual(testData);
    });
  });

  describe('LOG_LEVELS', () => {
    it('should have correct log level values', () => {
      expect(LOG_LEVELS.DEBUG).toBe(0);
      expect(LOG_LEVELS.INFO).toBe(1);
      expect(LOG_LEVELS.WARN).toBe(2);
      expect(LOG_LEVELS.ERROR).toBe(3);
      expect(LOG_LEVELS.NONE).toBe(4);
    });

    it('should have log levels in correct order', () => {
      expect(LOG_LEVELS.DEBUG).toBeLessThan(LOG_LEVELS.INFO);
      expect(LOG_LEVELS.INFO).toBeLessThan(LOG_LEVELS.WARN);
      expect(LOG_LEVELS.WARN).toBeLessThan(LOG_LEVELS.ERROR);
      expect(LOG_LEVELS.ERROR).toBeLessThan(LOG_LEVELS.NONE);
    });
  });

  describe('Logger Behavior', () => {
    it('should handle undefined data gracefully', () => {
      logger.info('Message', 'Context', undefined);

      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];

      expect(logCall).toHaveLength(2); // Should not include undefined as third parameter
    });

    it('should handle null data', () => {
      logger.info('Message', 'Context', null);

      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];

      expect(logCall[2]).toBeNull();
    });

    it('should handle complex data objects', () => {
      const complexData = {
        nested: { deep: { value: 42 } },
        array: [1, 2, 3],
        func: () => {}
      };

      logger.debug('Complex data', 'ComplexContext', complexData);

      expect(consoleLogSpy).toHaveBeenCalled();
      const logCall = consoleLogSpy.mock.calls[0];

      expect(logCall[2]).toEqual(complexData);
    });
  });
});
