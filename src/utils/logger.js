/**
 * Structured Logger Utility
 * Provides consistent, configurable logging throughout the application
 *
 * @module utils/logger
 */

import { logError } from './errors';

/**
 * Log levels in order of severity
 */
export const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4
};

/**
 * Current log level - can be configured via environment
 * In production, typically set to WARN or ERROR
 * In development, typically set to DEBUG or INFO
 */
let currentLogLevel = import.meta.env.MODE === 'production' ? LOG_LEVELS.WARN : LOG_LEVELS.DEBUG;

/**
 * Format log message with context and optional data
 * @param {string} level - Log level name
 * @param {string} message - Log message
 * @param {string} context - Context/module name (e.g., 'PokedexStore', 'offlineQueue')
 * @param {*} data - Optional structured data to log
 * @returns {Array} Formatted log arguments
 */
const formatLogMessage = (level, message, context, data) => {
  const prefix = `[${level}]${context ? ` [${context}]` : ''}`;

  if (data !== undefined) {
    return [prefix, message, data];
  }

  return [prefix, message];
};

/**
 * Check if a log level should be output
 * @param {number} level - Log level to check
 * @returns {boolean} Whether to output the log
 */
const shouldLog = level => level >= currentLogLevel;

/**
 * Structured logger with consistent formatting
 */
export const logger = {
  /**
   * Debug level logging - for detailed diagnostic information
   * Only shown in development mode by default
   *
   * @param {string} message - Debug message
   * @param {string} [context] - Context/module name
   * @param {*} [data] - Optional structured data
   *
   * @example
   * logger.debug('Processing queue item', 'offlineQueue', { item })
   */
  debug: (message, context = '', data = undefined) => {
    if (shouldLog(LOG_LEVELS.DEBUG)) {
      console.log(...formatLogMessage('DEBUG', message, context, data));
    }
  },

  /**
   * Info level logging - for general informational messages
   *
   * @param {string} message - Info message
   * @param {string} [context] - Context/module name
   * @param {*} [data] - Optional structured data
   *
   * @example
   * logger.info('Offline queue processed', 'PokedexStore', { results })
   */
  info: (message, context = '', data = undefined) => {
    if (shouldLog(LOG_LEVELS.INFO)) {
      console.log(...formatLogMessage('INFO', message, context, data));
    }
  },

  /**
   * Warning level logging - for potentially problematic situations
   *
   * @param {string} message - Warning message
   * @param {string} [context] - Context/module name
   * @param {*} [data] - Optional structured data
   *
   * @example
   * logger.warn('No handler for queue item type', 'offlineQueue', { type: 'unknown' })
   */
  warn: (message, context = '', data = undefined) => {
    if (shouldLog(LOG_LEVELS.WARN)) {
      console.warn(...formatLogMessage('WARN', message, context, data));
    }
  },

  /**
   * Error level logging - for error conditions
   * Uses the existing logError utility for structured error handling
   *
   * @param {Error} error - Error object
   * @param {string} [context] - Context/module name
   *
   * @example
   * logger.error(new Error('Failed to fetch'), 'pokemon.api')
   */
  error: (error, context = '') => {
    if (shouldLog(LOG_LEVELS.ERROR)) {
      logError(error, context);
    }
  }
};

/**
 * Configure log level at runtime
 * @param {number} level - Log level from LOG_LEVELS
 *
 * @example
 * import { setLogLevel, LOG_LEVELS } from '@/utils/logger'
 * setLogLevel(LOG_LEVELS.ERROR) // Only show errors
 */
export const setLogLevel = level => {
  if (typeof level === 'number' && level >= LOG_LEVELS.DEBUG && level <= LOG_LEVELS.NONE) {
    currentLogLevel = level;
  }
};
