import { defineStore } from 'pinia';
import { fetchPokemonList, fetchPokemonDetails, retryWithBackoff } from '@/api/pokemon.api';
import { createStorageHelper } from '@/utils/storage';
import { STORAGE_KEYS, VIEW_MODES } from '@/constants/pokemon';
import { getUserMessage, isNetworkError, logError } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { offlineQueue } from '@/utils/offlineQueue';

async function fetchInChunks(items, fetchFn, chunkSize = 10) {
  const results = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    const chunkResults = await Promise.all(chunk.map(fetchFn));
    results.push(...chunkResults);
  }
  return results;
}

const saveTimeouts = new Map();
function debouncedSave(key, saveFn, delay = 500) {
  clearTimeout(saveTimeouts.get(key));
  saveTimeouts.set(key, setTimeout(saveFn, delay));
}

const caughtStorage = createStorageHelper(STORAGE_KEYS.CAUGHT, {});
const allPokemonStorage = createStorageHelper(STORAGE_KEYS.ALL, []);
const viewModeStorage = createStorageHelper(STORAGE_KEYS.VIEW_MODE, VIEW_MODES.GRID, false);

export const usePokedexStore = defineStore('pokedex', {
  state: () => ({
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
    caughtCount: state => Object.keys(state.caughtPokemon).length,
    allTypes: state => {
      const typesSet = new Set();
      state.allPokemon.forEach(pokemon => {
        pokemon.types?.forEach(({ type: { name } }) => typesSet.add(name));
      });
      return Array.from(typesSet).sort();
    }
  },
  actions: {
    async fetchAllPokemon(forceRefresh = false) {
      this.loading = true;
      this.error = null;
      this.lastFetchError = null;
      this.isOffline = false;

      try {
        const localAll = allPokemonStorage.load();

        if (localAll.length > 0 && !forceRefresh) {
          this.allPokemon = localAll;
          this.loading = false;
          return;
        }

        const list = await retryWithBackoff(() => fetchPokemonList());
        const detailedList = await fetchInChunks(
          list,
          p => retryWithBackoff(() => fetchPokemonDetails(p.name)),
          10
        );

        this.allPokemon = detailedList.map(p => ({
          id: p.id,
          name: p.name,
          sprites: p.sprites,
          types: p.types,
          height: p.height,
          weight: p.weight,
          stats: p.stats,
          caughtAt: this.caughtPokemon[p.name]?.caughtAt ?? null,
          notes: this.caughtPokemon[p.name]?.notes ?? ''
        }));

        allPokemonStorage.save(this.allPokemon);
      } catch (e) {
        logError(e, 'fetchAllPokemon');
        this.error = getUserMessage(e);
        this.lastFetchError = e;
        this.isOffline = isNetworkError(e);

        const localAll = allPokemonStorage.load();
        this.allPokemon = localAll.length > 0 ? localAll : [];
      } finally {
        this.loading = false;
      }
    },
    async catchPokemon(pokemon) {
      const caughtAt = new Date().toISOString();

      try {
        const hasCompleteData =
          pokemon.stats?.length > 0 &&
          pokemon.sprites &&
          pokemon.types?.length > 0 &&
          pokemon.height &&
          pokemon.weight;

        const details = hasCompleteData
          ? pokemon
          : await retryWithBackoff(() => fetchPokemonDetails(pokemon.name));

        const { id, name, sprites, types, height, weight, stats } = details;

        this.caughtPokemon[pokemon.name] = {
          id,
          name,
          caughtAt,
          sprites,
          types,
          height,
          weight,
          stats,
          notes: ''
        };
      } catch (error) {
        logError(error, `catchPokemon(${pokemon.name})`);
        const { id, name, sprites, types, height, weight, stats } = pokemon;

        this.caughtPokemon[pokemon.name] = {
          id: id ?? null,
          name,
          caughtAt,
          sprites: sprites ?? null,
          types: types ?? [],
          height: height ?? null,
          weight: weight ?? null,
          stats: stats ?? [],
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
        debouncedSave('notes', () => caughtStorage.save(this.caughtPokemon));
      }
    },
    setViewMode(mode) {
      this.viewMode = mode;
      viewModeStorage.save(mode);
    },
    saveAllState() {
      caughtStorage.save(this.caughtPokemon);
      allPokemonStorage.save(this.allPokemon);
    },
    async processOfflineQueue() {
      const handlers = {
        catch: payload => this.catchPokemon(payload),
        release: ({ name }) => this.uncatchPokemon(name),
        updateNotes: ({ name, notes }) => this.updateNotes(name, notes)
      };

      const results = await offlineQueue.process(handlers);

      logger.info('Offline queue processed', 'PokedexStore', results);

      return results;
    }
  }
});
