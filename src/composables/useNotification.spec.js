/**
 * 🧪 Tests for useNotification Composable
 * Tests notification system with different types, durations, and dismissal
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useNotification, NOTIFICATION_TYPES } from './useNotification';

describe('useNotification.js - Notification Composable', () => {
  let notificationSystem;

  beforeEach(() => {
    vi.useFakeTimers();
    notificationSystem = useNotification();
    // Clear any existing notifications
    notificationSystem.clearAll();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('Notification Constants', () => {
    it('exports correct notification types', () => {
      expect(NOTIFICATION_TYPES.ERROR).toBe('error');
      expect(NOTIFICATION_TYPES.SUCCESS).toBe('success');
      expect(NOTIFICATION_TYPES.INFO).toBe('info');
      expect(NOTIFICATION_TYPES.WARNING).toBe('warning');
    });
  });

  describe('Basic Notification Creation', () => {
    it('creates a notification with default info type', () => {
      const id = notificationSystem.show('Test message');

      expect(notificationSystem.notifications.value).toHaveLength(1);
      expect(notificationSystem.notifications.value[0]).toMatchObject({
        id,
        message: 'Test message',
        type: NOTIFICATION_TYPES.INFO
      });
      expect(notificationSystem.notifications.value[0].timestamp).toBeDefined();
    });

    it('creates a notification with custom type', () => {
      const id = notificationSystem.show('Error message', NOTIFICATION_TYPES.ERROR);

      expect(notificationSystem.notifications.value[0]).toMatchObject({
        id,
        message: 'Error message',
        type: NOTIFICATION_TYPES.ERROR
      });
    });

    it('generates unique IDs for each notification', () => {
      const id1 = notificationSystem.show('Message 1');
      const id2 = notificationSystem.show('Message 2');
      const id3 = notificationSystem.show('Message 3');

      expect(id1).not.toBe(id2);
      expect(id2).not.toBe(id3);
      expect(id1).not.toBe(id3);
    });

    it('adds multiple notifications to the list', () => {
      notificationSystem.show('Message 1');
      notificationSystem.show('Message 2');
      notificationSystem.show('Message 3');

      expect(notificationSystem.notifications.value).toHaveLength(3);
    });
  });

  describe('Notification Type Shortcuts', () => {
    it('creates error notification with showError', () => {
      const id = notificationSystem.showError('Error occurred');

      expect(notificationSystem.notifications.value[0]).toMatchObject({
        id,
        message: 'Error occurred',
        type: NOTIFICATION_TYPES.ERROR
      });
    });

    it('creates success notification with showSuccess', () => {
      const id = notificationSystem.showSuccess('Action successful');

      expect(notificationSystem.notifications.value[0]).toMatchObject({
        id,
        message: 'Action successful',
        type: NOTIFICATION_TYPES.SUCCESS
      });
    });

    it('creates info notification with showInfo', () => {
      const id = notificationSystem.showInfo('Information message');

      expect(notificationSystem.notifications.value[0]).toMatchObject({
        id,
        message: 'Information message',
        type: NOTIFICATION_TYPES.INFO
      });
    });

    it('creates warning notification with showWarning', () => {
      const id = notificationSystem.showWarning('Warning message');

      expect(notificationSystem.notifications.value[0]).toMatchObject({
        id,
        message: 'Warning message',
        type: NOTIFICATION_TYPES.WARNING
      });
    });
  });

  describe('Auto-Dismiss Functionality', () => {
    it('auto-dismisses notification after default duration', () => {
      notificationSystem.show('Test message', NOTIFICATION_TYPES.INFO, 5000);

      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(5000);

      expect(notificationSystem.notifications.value).toHaveLength(0);
    });

    it('auto-dismisses error notification after 5 seconds', () => {
      notificationSystem.showError('Error message');

      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(5000);

      expect(notificationSystem.notifications.value).toHaveLength(0);
    });

    it('auto-dismisses success notification after 3 seconds', () => {
      notificationSystem.showSuccess('Success message');

      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(3000);

      expect(notificationSystem.notifications.value).toHaveLength(0);
    });

    it('auto-dismisses info notification after 4 seconds', () => {
      notificationSystem.showInfo('Info message');

      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(4000);

      expect(notificationSystem.notifications.value).toHaveLength(0);
    });

    it('auto-dismisses warning notification after 4 seconds', () => {
      notificationSystem.showWarning('Warning message');

      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(4000);

      expect(notificationSystem.notifications.value).toHaveLength(0);
    });

    it('does not auto-dismiss when duration is 0', () => {
      notificationSystem.show('Persistent message', NOTIFICATION_TYPES.INFO, 0);

      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(10000);

      expect(notificationSystem.notifications.value).toHaveLength(1);
    });

    it('uses custom duration when provided', () => {
      notificationSystem.show('Custom duration', NOTIFICATION_TYPES.INFO, 2000);

      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(1999);
      expect(notificationSystem.notifications.value).toHaveLength(1);

      vi.advanceTimersByTime(1);
      expect(notificationSystem.notifications.value).toHaveLength(0);
    });
  });

  describe('Manual Dismissal', () => {
    it('dismisses notification by ID', () => {
      const id1 = notificationSystem.show('Message 1');
      const id2 = notificationSystem.show('Message 2');
      const id3 = notificationSystem.show('Message 3');

      expect(notificationSystem.notifications.value).toHaveLength(3);

      notificationSystem.dismiss(id2);

      expect(notificationSystem.notifications.value).toHaveLength(2);
      expect(notificationSystem.notifications.value.find(n => n.id === id1)).toBeDefined();
      expect(notificationSystem.notifications.value.find(n => n.id === id3)).toBeDefined();
      expect(notificationSystem.notifications.value.find(n => n.id === id2)).toBeUndefined();
    });

    it('does nothing when dismissing non-existent ID', () => {
      notificationSystem.show('Message 1');
      notificationSystem.show('Message 2');

      expect(notificationSystem.notifications.value).toHaveLength(2);

      notificationSystem.dismiss(999);

      expect(notificationSystem.notifications.value).toHaveLength(2);
    });

    it('can dismiss first notification', () => {
      const id1 = notificationSystem.show('Message 1');
      notificationSystem.show('Message 2');

      notificationSystem.dismiss(id1);

      expect(notificationSystem.notifications.value).toHaveLength(1);
      expect(notificationSystem.notifications.value[0].message).toBe('Message 2');
    });

    it('can dismiss last notification', () => {
      notificationSystem.show('Message 1');
      const id2 = notificationSystem.show('Message 2');

      notificationSystem.dismiss(id2);

      expect(notificationSystem.notifications.value).toHaveLength(1);
      expect(notificationSystem.notifications.value[0].message).toBe('Message 1');
    });
  });

  describe('Clear All Notifications', () => {
    it('clears all notifications', () => {
      notificationSystem.show('Message 1');
      notificationSystem.show('Message 2');
      notificationSystem.show('Message 3');

      expect(notificationSystem.notifications.value).toHaveLength(3);

      notificationSystem.clearAll();

      expect(notificationSystem.notifications.value).toHaveLength(0);
    });

    it('does nothing when clearing empty notification list', () => {
      expect(notificationSystem.notifications.value).toHaveLength(0);

      notificationSystem.clearAll();

      expect(notificationSystem.notifications.value).toHaveLength(0);
    });
  });

  describe('Shared State Across Instances', () => {
    it('shares notifications across multiple instances', () => {
      const system1 = useNotification();
      const system2 = useNotification();

      system1.show('Message from system 1');
      system2.show('Message from system 2');

      expect(system1.notifications.value).toHaveLength(2);
      expect(system2.notifications.value).toHaveLength(2);
      expect(system1.notifications.value).toEqual(system2.notifications.value);
    });

    it('dismissal in one instance affects all instances', () => {
      const system1 = useNotification();
      const system2 = useNotification();

      const id = system1.show('Shared message');

      expect(system2.notifications.value).toHaveLength(1);

      system2.dismiss(id);

      expect(system1.notifications.value).toHaveLength(0);
      expect(system2.notifications.value).toHaveLength(0);
    });

    it('clearAll in one instance clears for all instances', () => {
      const system1 = useNotification();
      const system2 = useNotification();

      system1.show('Message 1');
      system2.show('Message 2');

      expect(system1.notifications.value).toHaveLength(2);
      expect(system2.notifications.value).toHaveLength(2);

      system1.clearAll();

      expect(system1.notifications.value).toHaveLength(0);
      expect(system2.notifications.value).toHaveLength(0);
    });
  });

  describe('Notification Structure', () => {
    it('includes all required fields in notification', () => {
      const id = notificationSystem.show('Test message', NOTIFICATION_TYPES.ERROR, 5000);

      const notification = notificationSystem.notifications.value[0];

      expect(notification).toHaveProperty('id', id);
      expect(notification).toHaveProperty('message', 'Test message');
      expect(notification).toHaveProperty('type', NOTIFICATION_TYPES.ERROR);
      expect(notification).toHaveProperty('timestamp');
      expect(typeof notification.timestamp).toBe('number');
    });

    it('has increasing IDs across notifications', () => {
      const id1 = notificationSystem.show('Message 1');
      const id2 = notificationSystem.show('Message 2');
      const id3 = notificationSystem.show('Message 3');

      expect(id2).toBeGreaterThan(id1);
      expect(id3).toBeGreaterThan(id2);
    });
  });

  describe('Return Values', () => {
    it('returns notification ID from show', () => {
      const id = notificationSystem.show('Test');

      expect(typeof id).toBe('number');
      expect(id).toBeGreaterThan(0);
    });

    it('returns notification ID from showError', () => {
      const id = notificationSystem.showError('Error');

      expect(typeof id).toBe('number');
      expect(id).toBeGreaterThan(0);
    });

    it('returns notification ID from showSuccess', () => {
      const id = notificationSystem.showSuccess('Success');

      expect(typeof id).toBe('number');
      expect(id).toBeGreaterThan(0);
    });

    it('returns notification ID from showInfo', () => {
      const id = notificationSystem.showInfo('Info');

      expect(typeof id).toBe('number');
      expect(id).toBeGreaterThan(0);
    });

    it('returns notification ID from showWarning', () => {
      const id = notificationSystem.showWarning('Warning');

      expect(typeof id).toBe('number');
      expect(id).toBeGreaterThan(0);
    });
  });
});
