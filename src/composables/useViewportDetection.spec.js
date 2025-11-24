import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent } from 'vue';
import { mount } from '@vue/test-utils';
import { useViewportDetection } from './useViewportDetection';

describe('useViewportDetection.js - Viewport Detection Composable', () => {
  let originalInnerWidth;
  let resizeHandler;

  beforeEach(() => {
    originalInnerWidth = window.innerWidth;
    resizeHandler = null;

    // Mock addEventListener to capture the resize handler
    vi.spyOn(window, 'addEventListener').mockImplementation((event, handler) => {
      if (event === 'resize') {
        resizeHandler = handler;
      }
    });

    vi.spyOn(window, 'removeEventListener');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', {
      value: originalInnerWidth,
      writable: true,
      configurable: true
    });
  });

  function mountWithComposable() {
    let result;
    const TestComponent = defineComponent({
      template: '<div></div>',
      setup() {
        result = useViewportDetection();
        return {};
      }
    });
    const wrapper = mount(TestComponent);
    return { result, wrapper };
  }

  function setWindowWidth(width) {
    Object.defineProperty(window, 'innerWidth', {
      value: width,
      writable: true,
      configurable: true
    });
  }

  describe('Initial State', () => {
    it('returns isMobile as false for desktop width', () => {
      setWindowWidth(1024);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(false);
    });

    it('returns isMobile as true for mobile width', () => {
      setWindowWidth(375);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(true);
    });

    it('returns isMobile as true for tablet width (at breakpoint)', () => {
      setWindowWidth(768);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(true);
    });

    it('returns isMobile as false for width just above breakpoint', () => {
      setWindowWidth(769);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(false);
    });
  });

  describe('Event Listeners', () => {
    it('attaches resize event listener on mount', () => {
      mountWithComposable();

      expect(window.addEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
    });

    it('removes resize event listener on unmount', () => {
      const { wrapper } = mountWithComposable();

      wrapper.unmount();

      expect(window.removeEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
    });
  });

  describe('Responsive Behavior', () => {
    it('updates isMobile when window is resized to mobile width', () => {
      setWindowWidth(1024);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(false);

      // Simulate resize to mobile
      setWindowWidth(375);
      resizeHandler();

      expect(result.isMobile.value).toBe(true);
    });

    it('updates isMobile when window is resized to desktop width', () => {
      setWindowWidth(375);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(true);

      // Simulate resize to desktop
      setWindowWidth(1024);
      resizeHandler();

      expect(result.isMobile.value).toBe(false);
    });

    it('handles multiple resize events correctly', () => {
      setWindowWidth(1024);
      const { result } = mountWithComposable();

      // Desktop -> Mobile
      setWindowWidth(375);
      resizeHandler();
      expect(result.isMobile.value).toBe(true);

      // Mobile -> Tablet
      setWindowWidth(768);
      resizeHandler();
      expect(result.isMobile.value).toBe(true);

      // Tablet -> Desktop
      setWindowWidth(1440);
      resizeHandler();
      expect(result.isMobile.value).toBe(false);
    });
  });

  describe('Return Values', () => {
    it('returns an object with isMobile property', () => {
      const { result } = mountWithComposable();

      expect(result).toHaveProperty('isMobile');
    });

    it('returns isMobile as a ref', () => {
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBeDefined();
      expect(typeof result.isMobile.value).toBe('boolean');
    });
  });

  describe('Breakpoint Edge Cases', () => {
    it('correctly handles width of 1 pixel', () => {
      setWindowWidth(1);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(true);
    });

    it('correctly handles very large desktop width', () => {
      setWindowWidth(3840);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(false);
    });

    it('correctly handles width of 767 (just below tablet)', () => {
      setWindowWidth(767);
      const { result } = mountWithComposable();

      expect(result.isMobile.value).toBe(true);
    });
  });

  describe('Modern JavaScript Features', () => {
    const viewportConfigs = [
      { width: 320, device: 'mobile-small', expected: true },
      { width: 375, device: 'mobile', expected: true },
      { width: 768, device: 'tablet', expected: true },
      { width: 1024, device: 'desktop', expected: false },
      { width: 1920, device: 'desktop-large', expected: false }
    ];

    it.each(viewportConfigs)(
      'correctly detects $device at ${width}px',
      ({ width, expected, device }) => {
        setWindowWidth(width);
        const { result } = mountWithComposable();

        expect(result.isMobile.value).toBe(expected);
        expect(result?.isMobile?.value).toBeDefined();
      }
    );

    it('handles viewport changes with array methods', () => {
      const widths = [1920, 768, 375];
      const { result } = mountWithComposable();

      const results = widths.map(width => {
        setWindowWidth(width);
        resizeHandler();
        return { width, isMobile: result.isMobile.value };
      });

      expect(results.every(r => typeof r.isMobile === 'boolean')).toBe(true);
      expect(results.filter(r => r.isMobile).length).toBe(2);
      expect(results.some(r => !r.isMobile)).toBe(true);
    });

    it('uses destructuring and spread for multiple viewport checks', () => {
      const desktopWidths = [1024, 1440, 1920, 2560];
      const mobileWidths = [320, 375, 414, 768];
      const allWidths = [...desktopWidths, ...mobileWidths];

      const { result } = mountWithComposable();

      const testWidth = width => {
        setWindowWidth(width);
        resizeHandler();
        return result.isMobile.value;
      };

      expect(desktopWidths.every(w => !testWidth(w))).toBe(true);
      expect(mobileWidths.every(w => testWidth(w))).toBe(true);
      expect(allWidths.length).toBe(8);
    });

    it('uses template literals and nullish coalescing', () => {
      const testConfig = {
        width: 1024,
        expectedMobile: false,
        description: `desktop at ${1024}px`
      };

      setWindowWidth(testConfig?.width ?? 0);
      const { result } = mountWithComposable();

      const status = result.isMobile.value ? 'mobile' : 'desktop';
      const message = `Viewport is ${status} ${testConfig.description}`;

      expect(message).toContain('desktop');
      expect(result.isMobile.value).toBe(testConfig.expectedMobile);
    });

    it('uses default parameters and object shorthand', () => {
      const createViewportTest = ({ width = 1024, label = 'default' } = {}) => ({
        width,
        label,
        isMobile: width <= 768
      });

      const tests = [
        createViewportTest(),
        createViewportTest({ width: 375 }),
        createViewportTest({ width: 768, label: 'tablet' })
      ];

      const { result } = mountWithComposable();

      tests.forEach(({ width, isMobile: expectedMobile, label }) => {
        setWindowWidth(width);
        resizeHandler();
        expect(result.isMobile.value).toBe(expectedMobile);
      });

      expect(tests.map(({ label }) => label)).toEqual(['default', 'default', 'tablet']);
    });

    it('combines optional chaining with ternary operators', () => {
      setWindowWidth(768);
      const { result, wrapper } = mountWithComposable();

      const viewportInfo = {
        isMobile: result?.isMobile?.value,
        status: result?.isMobile?.value ? 'responsive' : 'fixed',
        component: wrapper?.vm
      };

      expect(viewportInfo.isMobile).toBe(true);
      expect(viewportInfo?.status).toBe('responsive');
      expect(viewportInfo?.component).toBeDefined();
    });
  });
});
