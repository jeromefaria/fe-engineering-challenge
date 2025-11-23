/**
 * Offline Queue Utility
 * Manages a queue of failed operations to retry when connection is restored
 *
 * @module utils/offlineQueue
 */

import { createStorageHelper } from './storage';
import { logError } from './errors';
import { logger } from './logger';
import { TIMINGS } from '@/constants/pokemon';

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
      id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      type,
      payload,
      timestamp: Date.now(),
      retries: 0,
      maxRetries
    };

    this.queue.push(item);
    this.save();
    this.notifyListeners();

    logger.debug(`Added ${type} operation to queue`, 'OfflineQueue', item);

    return item.id;
  }

  remove(id) {
    const index = this.queue.findIndex(item => item.id === id);
    if (index === -1) return;

    const removed = this.queue[index];
    this.queue = [...this.queue.slice(0, index), ...this.queue.slice(index + 1)];
    this.save();
    this.notifyListeners();
    logger.debug('Removed item from queue', 'OfflineQueue', removed);
  }

  getAll() {
    return [...this.queue];
  }

  size() {
    return this.queue.length;
  }

  clear() {
    this.queue = [];
    this.save();
    this.notifyListeners();
    logger.debug('Cleared queue', 'OfflineQueue');
  }

  /**
   * Process the queue with provided handlers
   * @param {Object} handlers - Map of operation types to handler functions
   * @returns {Promise<Object>} Results of processing
   */
  async process(handlers) {
    if (this.processing) {
      logger.warn('Already processing queue', 'OfflineQueue');

      return { success: 0, failed: 0, skipped: this.queue.length };
    }

    if (this.queue.length === 0) {
      logger.debug('Queue is empty', 'OfflineQueue');

      return { success: 0, failed: 0, skipped: 0 };
    }

    this.processing = true;
    const results = { success: 0, failed: 0, skipped: 0 };

    logger.info(`Processing ${this.queue.length} queued operations`, 'OfflineQueue');

    // Process items one at a time to avoid overwhelming the server
    const itemsToProcess = [...this.queue];

    for (const item of itemsToProcess) {
      const handler = handlers[item.type];

      if (!handler) {
        logger.warn(`No handler for type: ${item.type}`, 'OfflineQueue');
        results.skipped++;
        continue;
      }

      try {
        logger.debug(`Processing ${item.type}`, 'OfflineQueue', item.payload);
        await handler(item.payload);
        this.remove(item.id);
        results.success++;
        logger.debug(`Successfully processed ${item.type}`, 'OfflineQueue');
      } catch (error) {
        logError(error, `offlineQueue.process(${item.type})`);

        const queueItem = this.queue.find(q => q.id === item.id);
        if (!queueItem) continue;

        queueItem.retries++;

        if (queueItem.retries >= queueItem.maxRetries) {
          logger.warn(`Max retries reached for ${item.type}, removing from queue`, 'OfflineQueue');
          this.remove(item.id);
          results.failed++;
        } else {
          logger.info(
            `Retry ${queueItem.retries}/${queueItem.maxRetries} for ${item.type}`,
            'OfflineQueue'
          );
          this.save();
        }
      }

      // Small delay between operations to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, TIMINGS.QUEUE_ITEM_DELAY));
    }

    this.processing = false;
    this.notifyListeners();

    logger.info('Processing complete', 'OfflineQueue', results);

    return results;
  }

  subscribe(callback) {
    this.listeners.add(callback);

    return () => this.listeners.delete(callback);
  }

  notifyListeners() {
    const state = {
      size: this.queue.length,
      items: this.getAll(),
      processing: this.processing
    };

    for (const listener of this.listeners) {
      try {
        listener(state);
      } catch (error) {
        logError(error, 'offlineQueue.notifyListeners');
      }
    }
  }

  save() {
    queueStorage.save(this.queue);
  }
}

export const offlineQueue = new OfflineQueue();
export const useOfflineQueue = () => ({
  add: (type, payload, maxRetries) => offlineQueue.add(type, payload, maxRetries),
  remove: id => offlineQueue.remove(id),
  getAll: () => offlineQueue.getAll(),
  size: () => offlineQueue.size(),
  clear: () => offlineQueue.clear(),
  process: handlers => offlineQueue.process(handlers),
  subscribe: callback => offlineQueue.subscribe(callback)
});
