/**
 * Custom Error Classes
 * Typed errors for better error handling and user messaging
 *
 * @module utils/errors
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

export class ValidationError extends AppError {
  constructor(message, field = null) {
    super(message, message);
    this.field = field;
    this.isValidationError = true;
  }
}

export class StorageError extends AppError {
  constructor(message, originalError = null) {
    super(message, 'Failed to save data locally. Your browser storage may be full.', originalError);
    this.isStorageError = true;
  }
}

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

export const getUserMessage = error => {
  if (!error) return 'An unknown error occurred.';
  if (error.userMessage) return error.userMessage;
  if (isNetworkError(error))
    return 'Network error. Please check your internet connection and try again.';
  if (error.response?.status) return ApiError.getUserMessage(error.response.status);
  return error.message || 'An unexpected error occurred.';
};
export const logError = (error, context = '') => {
  const { name, message, stack, originalError } = error;
  const errorInfo = {
    name,
    message,
    context,
    timestamp: new Date().toISOString(),
    stack
  };

  if (originalError)
    errorInfo.originalError = { name: originalError.name, message: originalError.message };

  console.error('[Error]', errorInfo);

  // In production, you might send this to an error tracking service
  // Example: Sentry.captureException(error, { extra: errorInfo });
};
