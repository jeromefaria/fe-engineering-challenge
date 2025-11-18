// src/stores/pokedex.store.js
import { defineStore } from 'pinia';
import { fetchPokemonList, fetchPokemonDetails } from '@/api/pokemon.api.js';

export const usePokedexStore = defineStore('pokedex', {
  state: () => ({
    allPokemon: [],
    caughtPokemon: {}, // { name: { id, name, caughtAt, sprites, notes } }
    loading: false,
    error: null
  }),

  getters: {
    caughtPokemonList: state => Object.values(state.caughtPokemon),
    isCaught: state => name => !!state.caughtPokemon[name],
    caughtCount: state => Object.keys(state.caughtPokemon).length
  },

  actions: {
    async fetchAllPokemon(limit = 151, offset = 0) {
      this.loading = true;
      this.error = null;
      try {
        this.allPokemon = await fetchPokemonList(limit, offset);
      } catch (err) {
        this.error = err.message || 'Failed to fetch Pokémon';
      } finally {
        this.loading = false;
      }
    },

    async catchPokemon(pokemon) {
      try {
        // Fetch detailed info at catch time to get sprite & full data
        const details = await fetchPokemonDetails(pokemon.name);
        this.caughtPokemon[pokemon.name] = {
          id: details.id,
          name: details.name,
          caughtAt: new Date().toISOString(),
          sprites: details.sprites,
          notes: ''
        };
      } catch (error) {
        console.error('Failed to fetch Pokémon details when catching:', error);
        // Optionally fallback to basic data without sprites
        this.caughtPokemon[pokemon.name] = {
          id: pokemon.id || null,
          name: pokemon.name,
          caughtAt: new Date().toISOString(),
          sprites: null,
          notes: ''
        };
      }
    },

    uncatchPokemon(name) {
      delete this.caughtPokemon[name];
    },

    updateNotes(name, notes) {
      if (this.caughtPokemon[name]) {
        this.caughtPokemon[name].notes = notes;
      }
    }
  },

  persist: true // Enables persistence via pinia-plugin-persistedstate
});
