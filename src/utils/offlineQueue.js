/**
 * 📦 Offline Queue Utility
 * Manages a queue of failed operations to retry when connection is restored
 *
 * @module utils/offlineQueue
 */

import { createStorageHelper } from './storage';
import { logError } from './errors';

const QUEUE_KEY = 'mypokedex-offline-queue';
const queueStorage = createStorageHelper(QUEUE_KEY, []);

/**
 * Queue item structure:
 * {
 *   id: string,
 *   type: 'catch' | 'release' | 'updateNotes',
 *   payload: any,
 *   timestamp: number,
 *   retries: number,
 *   maxRetries: number
 * }
 */

class OfflineQueue {
  constructor() {
    this.queue = queueStorage.load();
    this.processing = false;
    this.listeners = new Set();
  }

  /**
   * Add an item to the queue
   * @param {string} type - Type of operation
   * @param {*} payload - Data for the operation
   * @param {number} maxRetries - Maximum retry attempts (default: 3)
   * @returns {string} Queue item ID
   */
  add(type, payload, maxRetries = 3) {
    const item = {
      id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      payload,
      timestamp: Date.now(),
      retries: 0,
      maxRetries
    };

    this.queue.push(item);
    this.save();
    this.notifyListeners();

    console.log(`[OfflineQueue] Added ${type} operation to queue`, item);
    return item.id;
  }

  /**
   * Remove an item from the queue
   * @param {string} id - Queue item ID
   */
  remove(id) {
    const index = this.queue.findIndex(item => item.id === id);
    if (index !== -1) {
      const removed = this.queue.splice(index, 1)[0];
      this.save();
      this.notifyListeners();
      console.log('[OfflineQueue] Removed item from queue', removed);
    }
  }

  /**
   * Get all queued items
   * @returns {Array} Queue items
   */
  getAll() {
    return [...this.queue];
  }

  /**
   * Get queue size
   * @returns {number} Number of items in queue
   */
  size() {
    return this.queue.length;
  }

  /**
   * Clear the entire queue
   */
  clear() {
    this.queue = [];
    this.save();
    this.notifyListeners();
    console.log('[OfflineQueue] Cleared queue');
  }

  /**
   * Process the queue with provided handlers
   * @param {Object} handlers - Map of operation types to handler functions
   * @returns {Promise<Object>} Results of processing
   */
  async process(handlers) {
    if (this.processing) {
      console.warn('[OfflineQueue] Already processing queue');
      return { success: 0, failed: 0, skipped: this.queue.length };
    }

    if (this.queue.length === 0) {
      console.log('[OfflineQueue] Queue is empty');
      return { success: 0, failed: 0, skipped: 0 };
    }

    this.processing = true;
    const results = { success: 0, failed: 0, skipped: 0 };

    console.log(`[OfflineQueue] Processing ${this.queue.length} queued operations`);

    // Process items one at a time to avoid overwhelming the server
    const itemsToProcess = [...this.queue];

    for (const item of itemsToProcess) {
      const handler = handlers[item.type];

      if (!handler) {
        console.warn(`[OfflineQueue] No handler for type: ${item.type}`);
        results.skipped++;
        continue;
      }

      try {
        console.log(`[OfflineQueue] Processing ${item.type}`, item.payload);
        await handler(item.payload);
        this.remove(item.id);
        results.success++;
        console.log(`[OfflineQueue] Successfully processed ${item.type}`);
      } catch (error) {
        logError(error, `offlineQueue.process(${item.type})`);

        // Increment retry count
        const queueItem = this.queue.find(q => q.id === item.id);
        if (queueItem) {
          queueItem.retries++;

          if (queueItem.retries >= queueItem.maxRetries) {
            console.error(
              `[OfflineQueue] Max retries reached for ${item.type}, removing from queue`
            );
            this.remove(item.id);
            results.failed++;
          } else {
            console.warn(
              `[OfflineQueue] Retry ${queueItem.retries}/${queueItem.maxRetries} for ${item.type}`
            );
            this.save();
          }
        }
      }

      // Small delay between operations
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    this.processing = false;
    this.notifyListeners();

    console.log('[OfflineQueue] Processing complete', results);
    return results;
  }

  /**
   * Subscribe to queue changes
   * @param {Function} callback - Called when queue changes
   * @returns {Function} Unsubscribe function
   */
  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Notify all listeners of queue changes
   */
  notifyListeners() {
    const state = {
      size: this.queue.length,
      items: this.getAll(),
      processing: this.processing
    };

    this.listeners.forEach(listener => {
      try {
        listener(state);
      } catch (error) {
        logError(error, 'offlineQueue.notifyListeners');
      }
    });
  }

  /**
   * Save queue to localStorage
   */
  save() {
    queueStorage.save(this.queue);
  }
}

// Singleton instance
export const offlineQueue = new OfflineQueue();

/**
 * Composable for using the offline queue in components
 * @returns {Object} Offline queue methods
 */
export const useOfflineQueue = () => {
  return {
    add: (type, payload, maxRetries) => offlineQueue.add(type, payload, maxRetries),
    remove: id => offlineQueue.remove(id),
    getAll: () => offlineQueue.getAll(),
    size: () => offlineQueue.size(),
    clear: () => offlineQueue.clear(),
    process: handlers => offlineQueue.process(handlers),
    subscribe: callback => offlineQueue.subscribe(callback)
  };
};
