/**
 * 🧪 Tests for Error Utility Classes and Functions
 * Tests custom error classes and error handling utilities
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  AppError,
  NetworkError,
  ApiError,
  ValidationError,
  StorageError,
  isNetworkError,
  getUserMessage,
  logError
} from './errors';

describe('errors.js - Error Utility Classes', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('AppError Class', () => {
    it('creates AppError with message', () => {
      const error = new AppError('Test error');

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(AppError);
      expect(error.message).toBe('Test error');
      expect(error.name).toBe('AppError');
    });

    it('sets userMessage to message by default', () => {
      const error = new AppError('Test error');

      expect(error.userMessage).toBe('Test error');
    });

    it('accepts custom userMessage', () => {
      const error = new AppError('Technical error', 'User-friendly message');

      expect(error.message).toBe('Technical error');
      expect(error.userMessage).toBe('User-friendly message');
    });

    it('stores original error', () => {
      const originalError = new Error('Original');
      const error = new AppError('Wrapped error', 'User message', originalError);

      expect(error.originalError).toBe(originalError);
    });

    it('sets timestamp', () => {
      const error = new AppError('Test');

      expect(error.timestamp).toBeDefined();
      expect(typeof error.timestamp).toBe('string');
      expect(new Date(error.timestamp)).toBeInstanceOf(Date);
    });

    it('has stack trace', () => {
      const error = new AppError('Test');

      expect(error.stack).toBeDefined();
    });
  });

  describe('NetworkError Class', () => {
    it('creates NetworkError with default user message', () => {
      const error = new NetworkError('Connection timeout');

      expect(error).toBeInstanceOf(NetworkError);
      expect(error).toBeInstanceOf(AppError);
      expect(error.message).toBe('Connection timeout');
      expect(error.userMessage).toBe(
        'Network error. Please check your internet connection and try again.'
      );
    });

    it('sets isNetworkError flag', () => {
      const error = new NetworkError('Network failure');

      expect(error.isNetworkError).toBe(true);
    });

    it('stores original error', () => {
      const originalError = new Error('Fetch failed');
      const error = new NetworkError('Network request failed', originalError);

      expect(error.originalError).toBe(originalError);
    });

    it('has correct name', () => {
      const error = new NetworkError('Test');

      expect(error.name).toBe('NetworkError');
    });
  });

  describe('ApiError Class', () => {
    it('creates ApiError with status code', () => {
      const error = new ApiError('API failed', 500);

      expect(error).toBeInstanceOf(ApiError);
      expect(error).toBeInstanceOf(AppError);
      expect(error.message).toBe('API failed');
      expect(error.statusCode).toBe(500);
    });

    it('sets isApiError flag', () => {
      const error = new ApiError('API error', 404);

      expect(error.isApiError).toBe(true);
    });

    it('generates user message for 400', () => {
      const error = new ApiError('Bad request', 400);

      expect(error.userMessage).toBe('Invalid request. Please try again.');
    });

    it('generates user message for 401', () => {
      const error = new ApiError('Unauthorized', 401);

      expect(error.userMessage).toBe('Authentication required.');
    });

    it('generates user message for 403', () => {
      const error = new ApiError('Forbidden', 403);

      expect(error.userMessage).toBe('Access denied.');
    });

    it('generates user message for 404', () => {
      const error = new ApiError('Not found', 404);

      expect(error.userMessage).toBe('The requested resource was not found.');
    });

    it('generates user message for 429', () => {
      const error = new ApiError('Too many requests', 429);

      expect(error.userMessage).toBe('Too many requests. Please slow down and try again.');
    });

    it('generates user message for 500', () => {
      const error = new ApiError('Server error', 500);

      expect(error.userMessage).toBe('Server error. Please try again later.');
    });

    it('generates user message for 502', () => {
      const error = new ApiError('Bad gateway', 502);

      expect(error.userMessage).toBe('Server error. Please try again later.');
    });

    it('generates user message for 503', () => {
      const error = new ApiError('Service unavailable', 503);

      expect(error.userMessage).toBe('Server error. Please try again later.');
    });

    it('generates user message for 504', () => {
      const error = new ApiError('Gateway timeout', 504);

      expect(error.userMessage).toBe('Server error. Please try again later.');
    });

    it('generates default message for unknown status code', () => {
      const error = new ApiError('Unknown error', 418);

      expect(error.userMessage).toBe('An unexpected error occurred. Please try again.');
    });

    it('handles null status code', () => {
      const error = new ApiError('API error', null);

      expect(error.statusCode).toBe(null);
      expect(error.userMessage).toBe('An unexpected error occurred. Please try again.');
    });
  });

  describe('ValidationError Class', () => {
    it('creates ValidationError with message', () => {
      const error = new ValidationError('Invalid input');

      expect(error).toBeInstanceOf(ValidationError);
      expect(error).toBeInstanceOf(AppError);
      expect(error.message).toBe('Invalid input');
    });

    it('sets isValidationError flag', () => {
      const error = new ValidationError('Validation failed');

      expect(error.isValidationError).toBe(true);
    });

    it('accepts field parameter', () => {
      const error = new ValidationError('Invalid email', 'email');

      expect(error.field).toBe('email');
    });

    it('has null field by default', () => {
      const error = new ValidationError('Validation failed');

      expect(error.field).toBe(null);
    });

    it('uses message as userMessage', () => {
      const error = new ValidationError('Email is required');

      expect(error.userMessage).toBe('Email is required');
    });
  });

  describe('StorageError Class', () => {
    it('creates StorageError with default user message', () => {
      const error = new StorageError('localStorage.setItem failed');

      expect(error).toBeInstanceOf(StorageError);
      expect(error).toBeInstanceOf(AppError);
      expect(error.message).toBe('localStorage.setItem failed');
      expect(error.userMessage).toBe(
        'Failed to save data locally. Your browser storage may be full.'
      );
    });

    it('sets isStorageError flag', () => {
      const error = new StorageError('Storage quota exceeded');

      expect(error.isStorageError).toBe(true);
    });

    it('stores original error', () => {
      const originalError = new Error('QuotaExceededError');
      const error = new StorageError('Storage failed', originalError);

      expect(error.originalError).toBe(originalError);
    });
  });

  describe('isNetworkError Function', () => {
    it('returns true for NetworkError instances', () => {
      const error = new NetworkError('Network failed');

      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for errors with isNetworkError flag', () => {
      const error = { isNetworkError: true };

      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for errors with "network" in message', () => {
      const error = new Error('Network connection failed');

      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for errors with "fetch" in message', () => {
      const error = new Error('Fetch request failed');

      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for ECONNABORTED error code', () => {
      const error = { code: 'ECONNABORTED', message: 'Request aborted' };

      expect(isNetworkError(error)).toBe(true);
    });

    it('returns true for ERR_NETWORK error code', () => {
      const error = { code: 'ERR_NETWORK', message: 'Network error' };

      expect(isNetworkError(error)).toBe(true);
    });

    it('returns false for non-network errors', () => {
      const error = new Error('Something else failed');

      expect(isNetworkError(error)).toBe(false);
    });

    it('returns false for ApiError', () => {
      const error = new ApiError('API failed', 500);

      expect(isNetworkError(error)).toBe(false);
    });

    it('handles case-insensitive matching', () => {
      const error1 = new Error('NETWORK failure');
      const error2 = new Error('FETCH failed');

      expect(isNetworkError(error1)).toBe(true);
      expect(isNetworkError(error2)).toBe(true);
    });
  });

  describe('getUserMessage Function', () => {
    it('returns error userMessage if available', () => {
      const error = new AppError('Technical', 'User-friendly');

      expect(getUserMessage(error)).toBe('User-friendly');
    });

    it('returns network message for network errors', () => {
      const error = new NetworkError('Connection failed');

      expect(getUserMessage(error)).toBe(
        'Network error. Please check your internet connection and try again.'
      );
    });

    it('returns appropriate message for API errors with status code', () => {
      const error = { response: { status: 404 } };

      expect(getUserMessage(error)).toBe('The requested resource was not found.');
    });

    it('returns error message if no userMessage', () => {
      const error = new Error('Something went wrong');

      expect(getUserMessage(error)).toBe('Something went wrong');
    });

    it('returns default message for null error', () => {
      expect(getUserMessage(null)).toBe('An unknown error occurred.');
    });

    it('returns default message for undefined error', () => {
      expect(getUserMessage(undefined)).toBe('An unknown error occurred.');
    });

    it('returns default message for error without message', () => {
      const error = {};

      expect(getUserMessage(error)).toBe('An unexpected error occurred.');
    });

    it('prioritizes userMessage over network detection', () => {
      const error = new NetworkError('Network failed');

      expect(getUserMessage(error)).toBe(
        'Network error. Please check your internet connection and try again.'
      );
    });
  });

  describe('logError Function', () => {
    it('logs error information to console', () => {
      const error = new Error('Test error');

      logError(error, 'test context');

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          name: 'Error',
          message: 'Test error',
          context: 'test context'
        })
      );
    });

    it('includes timestamp in log', () => {
      const error = new Error('Test');

      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          timestamp: expect.any(String)
        })
      );
    });

    it('includes stack trace', () => {
      const error = new Error('Test');

      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          stack: expect.any(String)
        })
      );
    });

    it('logs original error if present', () => {
      const originalError = new Error('Original');
      const error = new AppError('Wrapped', 'User msg', originalError);

      logError(error, 'wrapper context');

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          originalError: {
            name: 'Error',
            message: 'Original'
          }
        })
      );
    });

    it('works without context', () => {
      const error = new Error('Test');

      logError(error);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          context: ''
        })
      );
    });

    it('logs custom error classes correctly', () => {
      const error = new NetworkError('Network failed');

      logError(error, 'network context');

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        '[Error]',
        expect.objectContaining({
          name: 'NetworkError',
          message: 'Network failed',
          context: 'network context'
        })
      );
    });
  });
});
