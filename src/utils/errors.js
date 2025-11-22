/**
 * 🚨 Custom Error Classes
 * Typed errors for better error handling and user messaging
 *
 * @module utils/errors
 */

/**
 * Base application error class
 */
export class AppError extends Error {
  constructor(message, userMessage = null, originalError = null) {
    super(message);
    this.name = this.constructor.name;
    this.userMessage = userMessage || message;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Network-related errors
 */
export class NetworkError extends AppError {
  constructor(message, originalError = null) {
    super(
      message,
      'Network error. Please check your internet connection and try again.',
      originalError
    );
    this.isNetworkError = true;
  }
}

/**
 * API-related errors
 */
export class ApiError extends AppError {
  constructor(message, statusCode = null, originalError = null) {
    const userMessage = ApiError.getUserMessage(statusCode);
    super(message, userMessage, originalError);
    this.statusCode = statusCode;
    this.isApiError = true;
  }

  static getUserMessage(statusCode) {
    switch (statusCode) {
      case 400:
        return 'Invalid request. Please try again.';
      case 401:
        return 'Authentication required.';
      case 403:
        return 'Access denied.';
      case 404:
        return 'The requested resource was not found.';
      case 429:
        return 'Too many requests. Please slow down and try again.';
      case 500:
      case 502:
      case 503:
      case 504:
        return 'Server error. Please try again later.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }
}

/**
 * Validation errors
 */
export class ValidationError extends AppError {
  constructor(message, field = null) {
    super(message, message);
    this.field = field;
    this.isValidationError = true;
  }
}

/**
 * Storage-related errors
 */
export class StorageError extends AppError {
  constructor(message, originalError = null) {
    super(message, 'Failed to save data locally. Your browser storage may be full.', originalError);
    this.isStorageError = true;
  }
}

/**
 * 🔍 Check if error is a network error
 */
export const isNetworkError = error => {
  return (
    error instanceof NetworkError ||
    error?.isNetworkError ||
    error?.message?.toLowerCase().includes('network') ||
    error?.message?.toLowerCase().includes('fetch') ||
    error?.code === 'ECONNABORTED' ||
    error?.code === 'ERR_NETWORK'
  );
};

/**
 * 📊 Extract user-friendly message from any error
 */
export const getUserMessage = error => {
  if (!error) return 'An unknown error occurred.';

  // Check if it's our custom error with userMessage
  if (error.userMessage) return error.userMessage;

  // Check for network errors
  if (isNetworkError(error)) {
    return 'Network error. Please check your internet connection and try again.';
  }

  // Check for API errors with status codes
  if (error.response?.status) {
    return ApiError.getUserMessage(error.response.status);
  }

  // Return the error message or a default
  return error.message || 'An unexpected error occurred.';
};

/**
 * 📝 Log error for debugging
 */
export const logError = (error, context = '') => {
  const errorInfo = {
    name: error.name,
    message: error.message,
    context,
    timestamp: new Date().toISOString(),
    stack: error.stack
  };

  if (error.originalError) {
    errorInfo.originalError = {
      name: error.originalError.name,
      message: error.originalError.message
    };
  }

  console.error('[Error]', errorInfo);

  // In production, you might send this to an error tracking service
  // Example: Sentry.captureException(error, { extra: errorInfo });
};
