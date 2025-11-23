import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useShareMessages } from './useShareMessages';

describe('useShareMessages', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('Initialization', () => {
    it('returns reactive share messages object', () => {
      const { shareMessages } = useShareMessages();

      expect(shareMessages).toBeDefined();
      expect(typeof shareMessages).toBe('object');
    });

    it('returns reactive share message classes object', () => {
      const { shareMessageClasses } = useShareMessages();

      expect(shareMessageClasses).toBeDefined();
      expect(typeof shareMessageClasses).toBe('object');
    });

    it('returns handleShare function', () => {
      const { handleShare } = useShareMessages();

      expect(handleShare).toBeDefined();
      expect(typeof handleShare).toBe('function');
    });

    it('returns clearShareMessage function', () => {
      const { clearShareMessage } = useShareMessages();

      expect(clearShareMessage).toBeDefined();
      expect(typeof clearShareMessage).toBe('function');
    });

    it('initializes with empty share messages', () => {
      const { shareMessages } = useShareMessages();

      expect(Object.keys(shareMessages).length).toBe(0);
    });

    it('initializes with empty share message classes', () => {
      const { shareMessageClasses } = useShareMessages();

      expect(Object.keys(shareMessageClasses).length).toBe(0);
    });
  });

  describe('handleShare - Success Case', () => {
    it('sets share message and class on successful share', async () => {
      const { shareMessages, shareMessageClasses, handleShare } = useShareMessages();

      const pokemon = { name: 'pikachu', id: 25 };
      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'Shared successfully!' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, true);

      expect(mockShareAction).toHaveBeenCalledWith(pokemon, true);
      expect(shareMessages.pikachu).toBe('Shared successfully!');
      expect(shareMessageClasses.pikachu).toBe('success');
    });

    it('clears share message after timeout on success', async () => {
      const { shareMessages, handleShare } = useShareMessages();

      const pokemon = { name: 'bulbasaur', id: 1 };
      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'Copied to clipboard!' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, false);

      expect(shareMessages.bulbasaur).toBe('Copied to clipboard!');

      vi.advanceTimersByTime(3000);

      expect(shareMessages.bulbasaur).toBe('');
    });

    it('handles multiple Pokemon share messages independently', async () => {
      const { shareMessages, handleShare } = useShareMessages();

      const pokemon1 = { name: 'pikachu', id: 25 };
      const pokemon2 = { name: 'charizard', id: 6 };

      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs1 = {
        shareMessage: { value: 'Pikachu shared!' },
        shareMessageClass: { value: 'success' }
      };
      const refs2 = {
        shareMessage: { value: 'Charizard shared!' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon1, mockShareAction, refs1, true);
      await handleShare(pokemon2, mockShareAction, refs2, true);

      expect(shareMessages.pikachu).toBe('Pikachu shared!');
      expect(shareMessages.charizard).toBe('Charizard shared!');
    });
  });

  describe('handleShare - Error Case', () => {
    it('sets error message and class on share failure', async () => {
      const { shareMessages, shareMessageClasses, handleShare } = useShareMessages();

      const pokemon = { name: 'mewtwo', id: 150 };
      const mockShareAction = vi.fn().mockRejectedValue(new Error('Share failed'));
      const refs = {
        shareMessage: { value: 'Should not be used' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, true);

      expect(mockShareAction).toHaveBeenCalledWith(pokemon, true);
      expect(shareMessages.mewtwo).toBe('Failed to share');
      expect(shareMessageClasses.mewtwo).toBe('error');
    });

    it('clears error message after timeout', async () => {
      const { shareMessages, handleShare } = useShareMessages();

      const pokemon = { name: 'squirtle', id: 7 };
      const mockShareAction = vi.fn().mockRejectedValue(new Error('Network error'));
      const refs = {
        shareMessage: { value: '' },
        shareMessageClass: { value: '' }
      };

      await handleShare(pokemon, mockShareAction, refs, false);

      expect(shareMessages.squirtle).toBe('Failed to share');

      vi.advanceTimersByTime(3000);

      expect(shareMessages.squirtle).toBe('');
    });

    it('handles errors for different Pokemon independently', async () => {
      const { shareMessages, shareMessageClasses, handleShare } = useShareMessages();

      const pokemon1 = { name: 'jigglypuff', id: 39 };
      const pokemon2 = { name: 'snorlax', id: 143 };

      const mockShareAction1 = vi.fn().mockRejectedValue(new Error('Error 1'));
      const mockShareAction2 = vi.fn().mockRejectedValue(new Error('Error 2'));
      const refs = { shareMessage: { value: '' }, shareMessageClass: { value: '' } };

      await handleShare(pokemon1, mockShareAction1, refs, true);
      await handleShare(pokemon2, mockShareAction2, refs, true);

      expect(shareMessages.jigglypuff).toBe('Failed to share');
      expect(shareMessageClasses.jigglypuff).toBe('error');
      expect(shareMessages.snorlax).toBe('Failed to share');
      expect(shareMessageClasses.snorlax).toBe('error');
    });
  });

  describe('clearShareMessage', () => {
    it('clears share message for specific Pokemon', async () => {
      const { shareMessages, handleShare, clearShareMessage } = useShareMessages();

      const pokemon = { name: 'eevee', id: 133 };
      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'Shared!' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, true);
      expect(shareMessages.eevee).toBe('Shared!');

      clearShareMessage('eevee');
      expect(shareMessages.eevee).toBe('');
    });

    it('only clears specified Pokemon message', async () => {
      const { shareMessages, handleShare, clearShareMessage } = useShareMessages();

      const pokemon1 = { name: 'ditto', id: 132 };
      const pokemon2 = { name: 'mew', id: 151 };

      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'Shared!' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon1, mockShareAction, refs, true);
      await handleShare(pokemon2, mockShareAction, refs, true);

      clearShareMessage('ditto');

      expect(shareMessages.ditto).toBe('');
      expect(shareMessages.mew).toBe('Shared!');
    });

    it('handles clearing non-existent Pokemon message', () => {
      const { clearShareMessage } = useShareMessages();

      expect(() => clearShareMessage('nonexistent')).not.toThrow();
    });
  });

  describe('Timing', () => {
    it('uses correct timeout duration for success messages', async () => {
      const { shareMessages, handleShare } = useShareMessages();

      const pokemon = { name: 'gyarados', id: 130 };
      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'Success!' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, true);
      expect(shareMessages.gyarados).toBe('Success!');

      vi.advanceTimersByTime(2999);
      expect(shareMessages.gyarados).toBe('Success!');

      vi.advanceTimersByTime(1);
      expect(shareMessages.gyarados).toBe('');
    });

    it('uses correct timeout duration for error messages', async () => {
      const { shareMessages, handleShare } = useShareMessages();

      const pokemon = { name: 'dragonite', id: 149 };
      const mockShareAction = vi.fn().mockRejectedValue(new Error('Failed'));
      const refs = { shareMessage: { value: '' }, shareMessageClass: { value: '' } };

      await handleShare(pokemon, mockShareAction, refs, true);
      expect(shareMessages.dragonite).toBe('Failed to share');

      vi.advanceTimersByTime(2999);
      expect(shareMessages.dragonite).toBe('Failed to share');

      vi.advanceTimersByTime(1);
      expect(shareMessages.dragonite).toBe('');
    });
  });

  describe('isCaught Parameter', () => {
    it('passes isCaught parameter to share action', async () => {
      const { handleShare } = useShareMessages();

      const pokemon = { name: 'articuno', id: 144 };
      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'Success' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, true);
      expect(mockShareAction).toHaveBeenCalledWith(pokemon, true);

      await handleShare(pokemon, mockShareAction, refs, false);
      expect(mockShareAction).toHaveBeenCalledWith(pokemon, false);
    });
  });

  describe('Reactivity', () => {
    it('updates shareMessages reactively', async () => {
      const { shareMessages, handleShare } = useShareMessages();

      const pokemon = { name: 'zapdos', id: 145 };
      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'First message' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, true);
      expect(shareMessages.zapdos).toBe('First message');

      refs.shareMessage.value = 'Second message';
      await handleShare(pokemon, mockShareAction, refs, true);
      expect(shareMessages.zapdos).toBe('Second message');
    });

    it('updates shareMessageClasses reactively', async () => {
      const { shareMessageClasses, handleShare } = useShareMessages();

      const pokemon = { name: 'moltres', id: 146 };
      const mockShareAction = vi.fn().mockResolvedValue(undefined);
      const refs = {
        shareMessage: { value: 'Message' },
        shareMessageClass: { value: 'success' }
      };

      await handleShare(pokemon, mockShareAction, refs, true);
      expect(shareMessageClasses.moltres).toBe('success');

      refs.shareMessageClass.value = 'info';
      await handleShare(pokemon, mockShareAction, refs, true);
      expect(shareMessageClasses.moltres).toBe('info');
    });
  });
});
