/**
 * 🧪 Network Status Composable Tests
 * Tests for network connectivity monitoring
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent } from 'vue';
import { mount } from '@vue/test-utils';
import { useNetworkStatus } from './useNetworkStatus';

describe('useNetworkStatus.js - Network Status Composable', () => {
  let originalNavigator;
  let mockConnection;

  beforeEach(() => {
    // Save original navigator
    originalNavigator = global.navigator;

    // Create mock connection object
    mockConnection = {
      type: 'wifi',
      effectiveType: '4g',
      downlink: 10,
      rtt: 50,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    };

    // Mock navigator
    Object.defineProperty(global, 'navigator', {
      value: {
        onLine: true,
        connection: mockConnection
      },
      writable: true,
      configurable: true
    });

    // Mock window event listeners
    global.window.addEventListener = vi.fn();
    global.window.removeEventListener = vi.fn();

    // Mock fetch
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    global.navigator = originalNavigator;
  });

  // Helper function to test composable within component context
  function mountWithComposable() {
    let result;
    const TestComponent = defineComponent({
      template: '<div></div>',
      setup() {
        result = useNetworkStatus();
        return {};
      }
    });
    const wrapper = mount(TestComponent);
    return { result, wrapper };
  }

  describe('Initial State', () => {
    it('returns initial online status from navigator', () => {
      const { result } = mountWithComposable();

      expect(result.isOnline.value).toBe(true);
    });

    it('returns initial offline status when navigator is offline', () => {
      Object.defineProperty(global.navigator, 'onLine', {
        value: false,
        writable: true
      });

      const { result } = mountWithComposable();

      expect(result.isOnline.value).toBe(false);
    });

    it('returns connection type from Network Information API', () => {
      const { result } = mountWithComposable();

      expect(result.connectionType.value).toBe('wifi');
    });

    it('returns effective type from Network Information API', () => {
      const { result } = mountWithComposable();

      expect(result.effectiveType.value).toBe('4g');
    });

    it('returns downlink speed from Network Information API', () => {
      const { result } = mountWithComposable();

      expect(result.downlink.value).toBe(10);
    });

    it('returns RTT from Network Information API', () => {
      const { result } = mountWithComposable();

      expect(result.rtt.value).toBe(50);
    });

    it('handles missing Network Information API gracefully', () => {
      Object.defineProperty(global.navigator, 'connection', {
        value: undefined,
        writable: true
      });

      const { result } = mountWithComposable();

      expect(result.connectionType.value).toBe('unknown');
      expect(result.effectiveType.value).toBe('unknown');
    });
  });

  describe('Event Listeners', () => {
    it('attaches online event listener on mount', () => {
      mountWithComposable();

      expect(window.addEventListener).toHaveBeenCalledWith('online', expect.any(Function));
    });

    it('attaches offline event listener on mount', () => {
      mountWithComposable();

      expect(window.addEventListener).toHaveBeenCalledWith('offline', expect.any(Function));
    });

    it('attaches connection change listener when Network Information API is available', () => {
      mountWithComposable();

      expect(mockConnection.addEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    });

    it('does not attach connection change listener when Network Information API is unavailable', () => {
      Object.defineProperty(global.navigator, 'connection', {
        value: undefined,
        writable: true
      });

      mountWithComposable();

      // Should not throw and should not call addEventListener on undefined
      expect(window.addEventListener).toHaveBeenCalled();
    });
  });

  describe('Manual Connectivity Check', () => {
    it('returns true when connectivity check succeeds', async () => {
      global.fetch = vi.fn().mockResolvedValue({ ok: true });

      const { result } = mountWithComposable();
      const isConnected = await result.checkConnectivity();

      expect(isConnected).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon?limit=1',
        expect.objectContaining({
          method: 'HEAD',
          cache: 'no-cache'
        })
      );
    });

    it('returns false when connectivity check fails', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const { result } = mountWithComposable();
      const isConnected = await result.checkConnectivity();

      expect(isConnected).toBe(false);
    });

    it('returns false when navigator is offline', async () => {
      Object.defineProperty(global.navigator, 'onLine', {
        value: false,
        writable: true
      });

      const { result } = mountWithComposable();
      const isConnected = await result.checkConnectivity();

      expect(isConnected).toBe(false);
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('returns false when fetch response is not ok', async () => {
      global.fetch = vi.fn().mockResolvedValue({ ok: false });

      const { result } = mountWithComposable();
      const isConnected = await result.checkConnectivity();

      expect(isConnected).toBe(false);
    });

    it('uses HEAD request for connectivity check', async () => {
      global.fetch = vi.fn().mockResolvedValue({ ok: true });

      const { result } = mountWithComposable();

      await result.checkConnectivity();

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ method: 'HEAD' })
      );
    });

    it('uses no-cache for connectivity check', async () => {
      global.fetch = vi.fn().mockResolvedValue({ ok: true });

      const { result } = mountWithComposable();

      await result.checkConnectivity();

      expect(global.fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ cache: 'no-cache' })
      );
    });
  });

  describe('Return Values', () => {
    it('returns all expected properties', () => {
      const { result } = mountWithComposable();

      expect(result).toHaveProperty('isOnline');
      expect(result).toHaveProperty('connectionType');
      expect(result).toHaveProperty('effectiveType');
      expect(result).toHaveProperty('downlink');
      expect(result).toHaveProperty('rtt');
      expect(result).toHaveProperty('checkConnectivity');
    });

    it('returns refs for reactive properties', () => {
      const { result } = mountWithComposable();

      expect(result.isOnline.value).toBeDefined();
      expect(result.connectionType.value).toBeDefined();
    });

    it('returns function for checkConnectivity', () => {
      const { result } = mountWithComposable();

      expect(typeof result.checkConnectivity).toBe('function');
    });
  });
});
