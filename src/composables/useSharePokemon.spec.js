/**
 * 🧪 Tests for useSharePokemon Composable
 * Tests share functionality with feedback handling
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useSharePokemon } from './useSharePokemon';
import { SHARE_MESSAGES, TIMINGS } from '@/constants/pokemon';
import { sharePokemon } from '@/utils/share';

vi.mock('@/utils/share', () => ({
  sharePokemon: vi.fn()
}));

describe('useSharePokemon.js - Share Pokémon Composable', () => {
  let shareComposable;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    shareComposable = useSharePokemon();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('Initial State', () => {
    it('initializes with empty share message', () => {
      expect(shareComposable.shareMessage.value).toBe('');
    });

    it('initializes with empty share message class', () => {
      expect(shareComposable.shareMessageClass.value).toBe('');
    });

    it('exposes handleShare function', () => {
      expect(typeof shareComposable.handleShare).toBe('function');
    });
  });

  describe('Successful Share - Native Share API', () => {
    it('shows success message for native share', async () => {
      const mockPokemon = { name: 'pikachu', id: 25 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'native'
      });

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_NATIVE);
      expect(shareComposable.shareMessageClass.value).toBe('success');
    });

    it('calls sharePokemon with correct parameters', async () => {
      const mockPokemon = { name: 'bulbasaur', id: 1 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'native'
      });

      await shareComposable.handleShare(mockPokemon, false);

      expect(sharePokemon).toHaveBeenCalledWith(mockPokemon, false);
      expect(sharePokemon).toHaveBeenCalledTimes(1);
    });

    it('auto-hides success message after duration', async () => {
      const mockPokemon = { name: 'charmander', id: 4 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'native'
      });

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_NATIVE);

      vi.advanceTimersByTime(TIMINGS.SHARE_MESSAGE_DURATION);

      expect(shareComposable.shareMessage.value).toBe('');
    });

    it('does not hide message before duration expires', async () => {
      const mockPokemon = { name: 'squirtle', id: 7 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'native'
      });

      await shareComposable.handleShare(mockPokemon, true);

      vi.advanceTimersByTime(TIMINGS.SHARE_MESSAGE_DURATION - 100);

      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_NATIVE);
    });
  });

  describe('Successful Share - Clipboard Fallback', () => {
    it('shows success message for clipboard share', async () => {
      const mockPokemon = { name: 'pikachu', id: 25 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'clipboard'
      });

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_CLIPBOARD);
      expect(shareComposable.shareMessageClass.value).toBe('success');
    });

    it('auto-hides clipboard success message', async () => {
      const mockPokemon = { name: 'eevee', id: 133 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'clipboard'
      });

      await shareComposable.handleShare(mockPokemon, false);

      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_CLIPBOARD);

      vi.advanceTimersByTime(TIMINGS.SHARE_MESSAGE_DURATION);

      expect(shareComposable.shareMessage.value).toBe('');
    });
  });

  describe('Failed Share', () => {
    it('shows error message when share fails', async () => {
      const mockPokemon = { name: 'mewtwo', id: 150 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: false,
        error: 'Share failed'
      });

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessage.value).toBe('Share failed');
      expect(shareComposable.shareMessageClass.value).toBe('error');
    });

    it('shows default error message when no error provided', async () => {
      const mockPokemon = { name: 'mew', id: 151 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: false
      });

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.ERROR_FAILED);
      expect(shareComposable.shareMessageClass.value).toBe('error');
    });

    it('auto-hides error message after duration', async () => {
      const mockPokemon = { name: 'ditto', id: 132 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: false,
        error: 'Custom error'
      });

      await shareComposable.handleShare(mockPokemon, false);

      expect(shareComposable.shareMessage.value).toBe('Custom error');

      vi.advanceTimersByTime(TIMINGS.SHARE_MESSAGE_DURATION);

      expect(shareComposable.shareMessage.value).toBe('');
    });
  });

  describe('Exception Handling', () => {
    it('handles exceptions gracefully', async () => {
      const mockPokemon = { name: 'gengar', id: 94 };
      vi.mocked(sharePokemon).mockRejectedValue(new Error('Unexpected error'));

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.ERROR_FAILED);
      expect(shareComposable.shareMessageClass.value).toBe('error');
    });

    it('auto-hides exception error message', async () => {
      const mockPokemon = { name: 'snorlax', id: 143 };
      vi.mocked(sharePokemon).mockRejectedValue(new Error('Network error'));

      await shareComposable.handleShare(mockPokemon, false);

      vi.advanceTimersByTime(TIMINGS.SHARE_MESSAGE_DURATION);

      expect(shareComposable.shareMessage.value).toBe('');
    });
  });

  describe('Multiple Share Attempts', () => {
    it('handles multiple consecutive shares', async () => {
      const mockPokemon1 = { name: 'pikachu', id: 25 };
      const mockPokemon2 = { name: 'bulbasaur', id: 1 };

      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'native'
      });

      await shareComposable.handleShare(mockPokemon1, true);
      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_NATIVE);

      await shareComposable.handleShare(mockPokemon2, false);
      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_NATIVE);

      expect(sharePokemon).toHaveBeenCalledTimes(2);
    });

    it('replaces previous message with new one', async () => {
      const mockPokemon1 = { name: 'pikachu', id: 25 };
      const mockPokemon2 = { name: 'bulbasaur', id: 1 };

      vi.mocked(sharePokemon)
        .mockResolvedValueOnce({ success: true, method: 'native' })
        .mockResolvedValueOnce({ success: true, method: 'clipboard' });

      await shareComposable.handleShare(mockPokemon1, true);
      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_NATIVE);

      await shareComposable.handleShare(mockPokemon2, false);
      expect(shareComposable.shareMessage.value).toBe(SHARE_MESSAGES.SUCCESS_CLIPBOARD);
    });

    it('shares both caught and uncaught Pokémon', async () => {
      const mockPokemon = { name: 'charizard', id: 6 };

      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'native'
      });

      await shareComposable.handleShare(mockPokemon, true);
      expect(sharePokemon).toHaveBeenCalledWith(mockPokemon, true);

      await shareComposable.handleShare(mockPokemon, false);
      expect(sharePokemon).toHaveBeenCalledWith(mockPokemon, false);

      expect(sharePokemon).toHaveBeenCalledTimes(2);
    });
  });

  describe('Message Class Updates', () => {
    it('sets success class for successful share', async () => {
      const mockPokemon = { name: 'jigglypuff', id: 39 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: true,
        method: 'native'
      });

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessageClass.value).toBe('success');
    });

    it('sets error class for failed share', async () => {
      const mockPokemon = { name: 'alakazam', id: 65 };
      vi.mocked(sharePokemon).mockResolvedValue({
        success: false,
        error: 'Failed'
      });

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessageClass.value).toBe('error');
    });

    it('sets error class for exceptions', async () => {
      const mockPokemon = { name: 'machamp', id: 68 };
      vi.mocked(sharePokemon).mockRejectedValue(new Error('Error'));

      await shareComposable.handleShare(mockPokemon, true);

      expect(shareComposable.shareMessageClass.value).toBe('error');
    });
  });
});
