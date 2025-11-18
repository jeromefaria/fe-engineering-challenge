// src/stores/pokedex.store.js
import { defineStore } from 'pinia';

// Use this to automatically persist state in localStorage
// (Ensure pinia-plugin-persistedstate is installed and used in main.js)

export const usePokedexStore = defineStore('pokedex', {
  // State: all Pokémon, caught Pokémon, loading/error flags
  state: () => ({
    allPokemon: [],
    caughtPokemon: {}, // { id: { id, name, caughtAt } }
    loading: false,
    error: null
  }),

  // Getters for computed data
  getters: {
    caughtPokemonList: state => Object.values(state.caughtPokemon),
    isCaught: state => id => !!state.caughtPokemon[id],
    caughtCount: state => Object.keys(state.caughtPokemon).length
  },

  // Actions for data fetching, catching, uncathing
  actions: {
    async fetchAllPokemon() {
      this.loading = true;
      this.error = null;
      try {
        const response = await import('../api/pokemon.api.js');
        this.allPokemon = await response.fetchPokemonList();
      } catch (err) {
        this.error = err.message || 'Failed to fetch Pokémon';
      } finally {
        this.loading = false;
      }
    },

    catchPokemon(pokemon) {
      this.caughtPokemon[pokemon.name] = {
        id: pokemon.id,
        name: pokemon.name,
        caughtAt: new Date().toISOString()
      };
    },

    uncatchPokemon(idOrName) {
      delete this.caughtPokemon[idOrName];
    },

    updateNotes(idOrName, notes) {
      if (this.caughtPokemon[idOrName]) {
        this.caughtPokemon[idOrName].notes = notes;
      }
    }
  },

  // Enable persistence to localStorage (via plugin)
  persist: true
});
