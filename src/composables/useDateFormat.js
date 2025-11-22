/**
 * 📅 Date Formatting Composable
 * Reusable date formatting utilities for consistent date display
 *
 * @module composables/useDateFormat
 */

/**
 * 🗓️ Composable for date formatting
 * Provides consistent date formatting across the application
 *
 * @returns {Object} Date formatting utilities
 * @returns {Function} return.formatDate - Format ISO date string to localized date
 *
 * @example
 * // In a Vue component
 * const { formatDate } = useDateFormat()
 * const formatted = formatDate('2024-01-15T10:30:00Z')
 * // Returns: "Jan 15, 2024"
 */
export const useDateFormat = () => {
  /**
   * 📆 Format date string to human-readable format
   *
   * @param {string} dateString - ISO date string
   * @returns {string} Formatted date string or empty string if invalid
   *
   * @example
   * formatDate('2024-01-15T10:30:00Z') // "Jan 15, 2024"
   * formatDate(null) // ""
   * formatDate('') // ""
   */
  const formatDate = dateString => {
    if (!dateString) return '';

    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return { formatDate };
};
