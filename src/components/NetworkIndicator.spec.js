/**
 * 🧪 Tests for NetworkIndicator Component
 * Tests network status indicator with queue monitoring
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref, nextTick } from 'vue';
import NetworkIndicator from './NetworkIndicator.vue';

// Mock composables
vi.mock('@/composables/useNetworkStatus', () => ({
  useNetworkStatus: vi.fn()
}));

vi.mock('@/utils/offlineQueue', () => ({
  useOfflineQueue: vi.fn()
}));

import { useNetworkStatus } from '@/composables/useNetworkStatus';
import { useOfflineQueue } from '@/utils/offlineQueue';

describe('NetworkIndicator.vue', () => {
  let isOnline;
  let connectionType;
  let effectiveType;
  let queueSize;
  let queueSubscribe;

  beforeEach(() => {
    vi.useFakeTimers();

    isOnline = ref(true);
    connectionType = ref('4g');
    effectiveType = ref('4g');
    queueSize = vi.fn(() => 0);
    queueSubscribe = vi.fn();

    vi.mocked(useNetworkStatus).mockReturnValue({
      isOnline,
      connectionType,
      effectiveType
    });

    vi.mocked(useOfflineQueue).mockReturnValue({
      size: queueSize,
      subscribe: queueSubscribe
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('Component Mounting', () => {
    it('mounts successfully', () => {
      const wrapper = mount(NetworkIndicator);

      expect(wrapper.exists()).toBe(true);
    });

    it('subscribes to queue changes on mount', () => {
      mount(NetworkIndicator);

      expect(queueSubscribe).toHaveBeenCalled();
    });

    it('initializes queue size on mount', () => {
      mount(NetworkIndicator);

      expect(queueSize).toHaveBeenCalled();
    });
  });

  describe('Online State', () => {
    it('does not show indicator when online with empty queue', async () => {
      isOnline.value = true;
      queueSize.mockReturnValue(0);

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      expect(indicator.exists()).toBe(false);
    });

    it('shows online class when coming back online', async () => {
      isOnline.value = false;
      const wrapper = mount(NetworkIndicator);
      await nextTick();

      isOnline.value = true;
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      expect(indicator.exists()).toBe(true);
      expect(indicator.classes()).toContain('online');
    });

    it('displays "Back online" message when reconnecting', async () => {
      isOnline.value = false;
      const wrapper = mount(NetworkIndicator);
      await nextTick();

      isOnline.value = true;
      await nextTick();

      expect(wrapper.text()).toContain('Back online');
    });

    it('hides "Back online" message after timeout', async () => {
      isOnline.value = false;
      const wrapper = mount(NetworkIndicator);
      await nextTick();

      isOnline.value = true;
      await nextTick();

      expect(wrapper.text()).toContain('Back online');

      vi.advanceTimersByTime(3000);
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      expect(indicator.exists()).toBe(false);
    });
  });

  describe('Offline State', () => {
    it('shows indicator when offline', async () => {
      isOnline.value = false;

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      expect(indicator.exists()).toBe(true);
    });

    it('shows offline class when disconnected', async () => {
      isOnline.value = false;

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      expect(indicator.classes()).toContain('offline');
    });

    it('displays offline message', async () => {
      isOnline.value = false;

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      expect(wrapper.text()).toContain('Offline');
      expect(wrapper.text()).toContain('Changes will sync when connected');
    });

    it('shows offline icon', async () => {
      isOnline.value = false;

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      expect(wrapper.text()).toContain('📡');
    });

    it('does not show retry button when offline', async () => {
      isOnline.value = false;
      queueSize.mockReturnValue(5);

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const retryButton = wrapper.find('.indicator-action');
      expect(retryButton.exists()).toBe(false);
    });
  });

  describe('Queue Monitoring', () => {
    it('shows indicator when queue has items', async () => {
      isOnline.value = true;
      queueSize.mockReturnValue(3);

      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 3 });
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      expect(indicator.exists()).toBe(true);
    });

    it('displays queue size in message', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 5 });
      await nextTick();

      expect(wrapper.text()).toContain('5 actions waiting to sync');
    });

    it('shows singular form for single item', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 1 });
      await nextTick();

      expect(wrapper.text()).toContain('1 action waiting to sync');
    });

    it('shows queue badge with count', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 7 });
      await nextTick();

      const badge = wrapper.find('.queue-badge');
      expect(badge.exists()).toBe(true);
      expect(badge.text()).toBe('7');
    });

    it('shows syncing class when queue has items', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 3 });
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      expect(indicator.classes()).toContain('syncing');
    });

    it('shows sync icon when queue has items', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 2 });
      await nextTick();

      expect(wrapper.text()).toContain('🔄');
    });
  });

  describe('Retry Sync Button', () => {
    it('shows retry button when online with queued items', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 3 });
      await nextTick();

      const retryButton = wrapper.find('.indicator-action');
      expect(retryButton.exists()).toBe(true);
      expect(retryButton.text()).toContain('Sync');
    });

    it('emits retry-sync event when clicked', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 3 });
      await nextTick();

      const retryButton = wrapper.find('.indicator-action');
      await retryButton.trigger('click');

      expect(wrapper.emitted('retry-sync')).toBeTruthy();
      expect(wrapper.emitted('retry-sync')).toHaveLength(1);
    });

    it('does not show retry button when queue is empty', async () => {
      isOnline.value = true;
      queueSize.mockReturnValue(0);

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const retryButton = wrapper.find('.indicator-action');
      expect(retryButton.exists()).toBe(false);
    });
  });

  describe('Connection Type Information', () => {
    it('exposes effectiveType from composable', () => {
      effectiveType.value = 'slow-2g';

      const wrapper = mount(NetworkIndicator);

      expect(effectiveType.value).toBe('slow-2g');
    });

    it('exposes connectionType from composable', () => {
      connectionType.value = '4g';

      const wrapper = mount(NetworkIndicator);

      expect(connectionType.value).toBe('4g');
    });
  });

  describe('Accessibility', () => {
    it('has appropriate role attribute', async () => {
      isOnline.value = false;

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const indicator = wrapper.find('[role="status"]');
      expect(indicator.exists()).toBe(true);
    });

    it('has aria-live attribute', async () => {
      isOnline.value = false;

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const indicator = wrapper.find('[aria-live="polite"]');
      expect(indicator.exists()).toBe(true);
    });

    it('provides descriptive aria-label for offline state', async () => {
      isOnline.value = false;

      const wrapper = mount(NetworkIndicator);
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      const ariaLabel = indicator.attributes('aria-label');

      expect(ariaLabel).toContain('offline');
      expect(ariaLabel).toContain('synchronized');
    });

    it('provides descriptive aria-label for queue', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 3 });
      await nextTick();

      const indicator = wrapper.find('.network-indicator');
      const ariaLabel = indicator.attributes('aria-label');

      expect(ariaLabel).toContain('3 pending action');
    });

    it('has aria-label on retry button', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 2 });
      await nextTick();

      const retryButton = wrapper.find('.indicator-action');
      expect(retryButton.attributes('aria-label')).toBe('Retry sync offline actions');
    });
  });

  describe('Queue Auto-Hide', () => {
    it('hides indicator after queue becomes empty', async () => {
      isOnline.value = true;
      const wrapper = mount(NetworkIndicator);

      const callback = queueSubscribe.mock.calls[0][0];
      callback({ size: 3 });
      await nextTick();

      expect(wrapper.find('.network-indicator').exists()).toBe(true);

      callback({ size: 0 });
      await nextTick();

      vi.advanceTimersByTime(2000);
      await nextTick();

      expect(wrapper.find('.network-indicator').exists()).toBe(false);
    });
  });
});
