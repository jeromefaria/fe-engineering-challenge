import { ref, onMounted, onUnmounted } from 'vue';

/**
 * Composable to detect if the current viewport is mobile
 * Mobile is defined as viewport width <= 768px (tablet breakpoint)
 * @returns {{ isMobile: Ref<boolean> }}
 */
export function useViewportDetection() {
  const isMobile = ref(false);

  const checkViewport = () => {
    isMobile.value = window.innerWidth <= 768;
  };

  onMounted(() => {
    checkViewport();
    window.addEventListener('resize', checkViewport);
  });

  onUnmounted(() => {
    window.removeEventListener('resize', checkViewport);
  });

  return {
    isMobile
  };
}
