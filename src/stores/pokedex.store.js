import { defineStore } from 'pinia';
import { fetchPokemonList, fetchPokemonDetails } from '@/api/pokemon.api';

const LS_KEY_CAUGHT = 'mypokedex-caught';
const LS_KEY_ALL = 'mypokedex-all';
const LS_KEY_VIEW_MODE = 'mypokedex-view-mode';

const saveCaughtToStorage = caughtObj =>
  localStorage.setItem(LS_KEY_CAUGHT, JSON.stringify(caughtObj));
const saveAllToStorage = allList => localStorage.setItem(LS_KEY_ALL, JSON.stringify(allList));
const saveViewModeToStorage = viewMode => localStorage.setItem(LS_KEY_VIEW_MODE, viewMode);
const loadCaughtFromStorage = () => {
  try {
    const saved = localStorage.getItem(LS_KEY_CAUGHT);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const loadAllFromStorage = () => {
  try {
    const saved = localStorage.getItem(LS_KEY_ALL);

    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const loadViewModeFromStorage = () => {
  try {
    const saved = localStorage.getItem(LS_KEY_VIEW_MODE);

    return saved || 'grid';
  } catch {
    return 'grid';
  }
};

export const usePokedexStore = defineStore('pokedex', {
  state: () => ({
    // Initialise from localStorage if present
    allPokemon: loadAllFromStorage(),
    caughtPokemon: loadCaughtFromStorage(),
    viewMode: loadViewModeFromStorage(),
    loading: false,
    error: null
  }),
  getters: {
    caughtPokemonList: state => Object.values(state.caughtPokemon),
    isCaught: state => name => !!state.caughtPokemon[name],
    caughtCount: state => Object.keys(state.caughtPokemon).length
  },
  actions: {
    async fetchAllPokemon() {
      this.loading = true;
      this.error = null;
      try {
        // First try to load from local storage
        const localAll = loadAllFromStorage();

        if (localAll.length > 0) {
          this.allPokemon = localAll;
        } else {
          // Fetch from API if local cache is empty
          const list = await fetchPokemonList();
          const detailedList = await Promise.all(list.map(p => fetchPokemonDetails(p.name)));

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
          saveAllToStorage(this.allPokemon);
        }
      } catch (e) {
        this.error = e.message || 'Unknown error';
        this.allPokemon = [];
        saveAllToStorage([]);
      } finally {
        this.loading = false;
      }
    },
    async catchPokemon(pokemon) {
      try {
        const details = await fetchPokemonDetails(pokemon.name);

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
      } catch {
        this.caughtPokemon[pokemon.name] = {
          id: null,
          name: pokemon.name,
          caughtAt: new Date().toISOString(),
          sprites: null,
          types: [],
          height: null,
          weight: null,
          stats: [],
          notes: ''
        };
      }
      saveCaughtToStorage(this.caughtPokemon);
      // Optionally update 'allPokemon' caughtAt/notes if needed
    },
    uncatchPokemon(name) {
      delete this.caughtPokemon[name];
      saveCaughtToStorage(this.caughtPokemon);
    },
    updateNotes(name, notes) {
      if (this.caughtPokemon[name]) {
        this.caughtPokemon[name].notes = notes;
        saveCaughtToStorage(this.caughtPokemon);
      }
    },
    setViewMode(mode) {
      this.viewMode = mode;
      saveViewModeToStorage(mode);
    },
    // Optional: Manual sync to localStorage for edge cases
    saveAllState() {
      saveCaughtToStorage(this.caughtPokemon);
      saveAllToStorage(this.allPokemon);
    }
  }
});
