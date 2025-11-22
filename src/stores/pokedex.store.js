import { defineStore } from 'pinia';
import { fetchPokemonList, fetchPokemonDetails, retryWithBackoff } from '@/api/pokemon.api';
import { createStorageHelper } from '@/utils/storage';
import { STORAGE_KEYS, VIEW_MODES } from '@/constants/pokemon';
import { getUserMessage, isNetworkError, logError } from '@/utils/errors';
import { offlineQueue } from '@/utils/offlineQueue';

// Create storage helpers with default values
const caughtStorage = createStorageHelper(STORAGE_KEYS.CAUGHT, {});
const allPokemonStorage = createStorageHelper(STORAGE_KEYS.ALL, []);
const viewModeStorage = createStorageHelper(STORAGE_KEYS.VIEW_MODE, VIEW_MODES.GRID, false); // Don't JSON stringify view mode

export const usePokedexStore = defineStore('pokedex', {
  state: () => ({
    // Initialise from localStorage if present
    allPokemon: allPokemonStorage.load(),
    caughtPokemon: caughtStorage.load(),
    viewMode: viewModeStorage.load(),
    loading: false,
    error: null,
    lastFetchError: null,
    isOffline: false
  }),
  getters: {
    caughtPokemonList: state => Object.values(state.caughtPokemon),
    isCaught: state => name => !!state.caughtPokemon[name],
    caughtCount: state => Object.keys(state.caughtPokemon).length
  },
  actions: {
    async fetchAllPokemon(forceRefresh = false) {
      this.loading = true;
      this.error = null;
      this.lastFetchError = null;
      this.isOffline = false;

      try {
        // First try to load from local storage
        const localAll = allPokemonStorage.load();

        if (localAll.length > 0 && !forceRefresh) {
          this.allPokemon = localAll;
          this.loading = false;
          return;
        }

        // Fetch from API with retry logic for network errors
        const list = await retryWithBackoff(() => fetchPokemonList());

        const detailedList = await Promise.all(
          list.map(p => retryWithBackoff(() => fetchPokemonDetails(p.name)))
        );

        this.allPokemon = detailedList.map(p => ({
          id: p.id,
          name: p.name,
          sprites: p.sprites,
          types: p.types,
          height: p.height,
          weight: p.weight,
          stats: p.stats,
          caughtAt: this.caughtPokemon[p.name]?.caughtAt || null,
          notes: this.caughtPokemon[p.name]?.notes || ''
        }));

        allPokemonStorage.save(this.allPokemon);
      } catch (e) {
        logError(e, 'fetchAllPokemon');

        // Store user-friendly error message
        this.error = getUserMessage(e);
        this.lastFetchError = e;

        // Check if it's a network error
        if (isNetworkError(e)) {
          this.isOffline = true;
        }

        // If we have cached data, use it instead of showing empty state
        const localAll = allPokemonStorage.load();
        if (localAll.length > 0) {
          this.allPokemon = localAll;
        } else {
          this.allPokemon = [];
        }
      } finally {
        this.loading = false;
      }
    },
    async catchPokemon(pokemon) {
      try {
        // Try to fetch full details with retry
        const details = await retryWithBackoff(() => fetchPokemonDetails(pokemon.name));

        this.caughtPokemon[pokemon.name] = {
          id: details.id,
          name: details.name,
          caughtAt: new Date().toISOString(),
          sprites: details.sprites,
          types: details.types,
          height: details.height,
          weight: details.weight,
          stats: details.stats,
          notes: ''
        };
      } catch (error) {
        logError(error, `catchPokemon(${pokemon.name})`);

        // If API fails, still catch the Pokémon with basic data
        this.caughtPokemon[pokemon.name] = {
          id: pokemon.id || null,
          name: pokemon.name,
          caughtAt: new Date().toISOString(),
          sprites: pokemon.sprites || null,
          types: pokemon.types || [],
          height: pokemon.height || null,
          weight: pokemon.weight || null,
          stats: pokemon.stats || [],
          notes: ''
        };
      }
      caughtStorage.save(this.caughtPokemon);
    },
    uncatchPokemon(name) {
      delete this.caughtPokemon[name];
      caughtStorage.save(this.caughtPokemon);
    },
    updateNotes(name, notes) {
      if (this.caughtPokemon[name]) {
        this.caughtPokemon[name].notes = notes;
        caughtStorage.save(this.caughtPokemon);
      }
    },
    setViewMode(mode) {
      this.viewMode = mode;
      viewModeStorage.save(mode);
    },
    // Optional: Manual sync to localStorage for edge cases
    saveAllState() {
      caughtStorage.save(this.caughtPokemon);
      allPokemonStorage.save(this.allPokemon);
    },
    /**
     * Process offline queue - sync pending operations when connection is restored
     * @returns {Promise<Object>} Results of processing
     */
    async processOfflineQueue() {
      const handlers = {
        catch: async payload => {
          await this.catchPokemon(payload);
        },
        release: async payload => {
          this.uncatchPokemon(payload.name);
        },
        updateNotes: async payload => {
          this.updateNotes(payload.name, payload.notes);
        }
      };

      const results = await offlineQueue.process(handlers);
      console.log('[PokedexStore] Offline queue processed:', results);
      return results;
    }
  }
});
