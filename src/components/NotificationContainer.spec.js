/**
 * 🧪 Tests for NotificationContainer Component
 * Tests notification display and dismissal
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import NotificationContainer from './NotificationContainer.vue';
import { useNotification, NOTIFICATION_TYPES } from '@/composables/useNotification';

describe('NotificationContainer.vue', () => {
  let notificationSystem;

  beforeEach(() => {
    notificationSystem = useNotification();
    notificationSystem.clearAll();
  });

  describe('Component Rendering', () => {
    it('mounts successfully', () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      expect(wrapper.exists()).toBe(true);
      wrapper.unmount();
    });

    it('renders notification container with teleport', () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      const container = document.querySelector('.notification-container');
      expect(container).toBeTruthy();
      wrapper.unmount();
    });
  });

  describe('Displaying Notifications', () => {
    it('displays a notification when added', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.showError('Error message');
      await nextTick();

      const notifications = document.querySelectorAll('.notification');
      expect(notifications.length).toBeGreaterThan(0);

      wrapper.unmount();
    });

    it('displays notification message correctly', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.show('Test notification message');
      await nextTick();

      const body = document.body.textContent;
      expect(body).toContain('Test notification message');

      wrapper.unmount();
    });
  });

  describe('Notification Types', () => {
    it('renders error notification with correct class', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.showError('Error message');
      await nextTick();

      const notification = document.querySelector('.notification-error');
      expect(notification).toBeTruthy();

      wrapper.unmount();
    });

    it('renders success notification with correct class', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.showSuccess('Success message');
      await nextTick();

      const notification = document.querySelector('.notification-success');
      expect(notification).toBeTruthy();

      wrapper.unmount();
    });

    it('shows correct icon for error notifications', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.showError('Error');
      await nextTick();

      const icon = document.querySelector('.notification-icon');
      expect(icon.textContent).toBe('❌');

      wrapper.unmount();
    });

    it('shows correct icon for success notifications', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.showSuccess('Success');
      await nextTick();

      const icon = document.querySelector('.notification-icon');
      expect(icon.textContent).toBe('✅');

      wrapper.unmount();
    });
  });

  describe('Dismissing Notifications', () => {
    it('shows close button on notifications', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.show('Test notification');
      await nextTick();

      const closeButton = document.querySelector('.notification-close');
      expect(closeButton).toBeTruthy();

      wrapper.unmount();
    });

    it('removes notification when close button is clicked', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.show('Test notification');
      await nextTick();

      let notifications = document.querySelectorAll('.notification');
      expect(notifications.length).toBe(1);

      const closeButton = document.querySelector('.notification-close');
      closeButton.click();
      await nextTick();

      notifications = document.querySelectorAll('.notification');
      expect(notifications.length).toBe(0);

      wrapper.unmount();
    });
  });

  describe('Accessibility', () => {
    it('has appropriate accessibility attributes', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      const container = document.querySelector('[role="region"]');
      expect(container).toBeTruthy();
      expect(container.getAttribute('aria-live')).toBe('polite');
      expect(container.getAttribute('aria-atomic')).toBe('true');

      wrapper.unmount();
    });

    it('has role="alert" on notifications', async () => {
      const wrapper = mount(NotificationContainer, {
        attachTo: document.body
      });

      notificationSystem.show('Test');
      await nextTick();

      const notification = document.querySelector('[role="alert"]');
      expect(notification).toBeTruthy();

      wrapper.unmount();
    });
  });
});
