/**
 * 🎮 Share Pokémon Composable
 * Reusable composition function for sharing Pokémon across components
 * Handles share logic, state management, and user feedback
 *
 * @module composables/useSharePokemon
 */

import { ref } from 'vue';
import { sharePokemon } from '@/utils/share';
import { SHARE_MESSAGES, TIMINGS } from '@/constants/pokemon';

/**
 * 📤 Composable for sharing Pokémon with feedback
 * Provides share functionality with automatic message handling
 *
 * @returns {Object} Share methods and state
 * @returns {Ref<string>} return.shareMessage - Current share message
 * @returns {Ref<string>} return.shareMessageClass - CSS class for message styling
 * @returns {Function} return.handleShare - Share a Pokémon with feedback
 *
 * @example
 * // In a Vue component
 * const { shareMessage, shareMessageClass, handleShare } = useSharePokemon()
 * await handleShare(pikachu, true)
 */
export const useSharePokemon = () => {
  // 💬 Share feedback state
  const shareMessage = ref('');
  const shareMessageClass = ref('');

  /**
   * 📤 Handle Pokémon sharing with user feedback
   * Calls share utility and displays success/error message
   *
   * @param {Object} pokemon - The Pokémon to share
   * @param {boolean} isCaught - Whether the Pokémon is caught
   * @returns {Promise<void>}
   *
   * @example
   * await handleShare(bulbasaur, false)
   */
  const handleShare = async (pokemon, isCaught) => {
    try {
      const result = await sharePokemon(pokemon, isCaught);

      if (result.success) {
        // ✅ Success feedback
        const message =
          result.method === 'native'
            ? SHARE_MESSAGES.SUCCESS_NATIVE
            : SHARE_MESSAGES.SUCCESS_CLIPBOARD;
        showShareMessage(message, 'success');
      } else {
        // ❌ Error feedback
        showShareMessage(result.error || SHARE_MESSAGES.ERROR_FAILED, 'error');
      }
    } catch (error) {
      // 🚨 Unexpected error
      showShareMessage(SHARE_MESSAGES.ERROR_FAILED, 'error');
    }
  };

  /**
   * 💬 Display share feedback message
   * Shows message with appropriate styling and auto-hides after duration
   *
   * @param {string} message - Message to display
   * @param {string} type - Message type ('success' or 'error')
   * @private
   */
  const showShareMessage = (message, type) => {
    shareMessage.value = message;
    shareMessageClass.value = type;

    // ⏱️ Auto-hide message after duration
    setTimeout(() => {
      shareMessage.value = '';
    }, TIMINGS.SHARE_MESSAGE_DURATION);
  };

  return {
    shareMessage,
    shareMessageClass,
    handleShare
  };
};
