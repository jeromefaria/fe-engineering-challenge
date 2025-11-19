import { defineStore } from 'pinia';
import { fetchPokemonList, fetchPokemonDetails } from '@/api/pokemon.api';

export const usePokedexStore = defineStore('pokedex', {
  state: () => ({
    allPokemon: [],
    caughtPokemon: {},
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
        const list = await fetchPokemonList(49);
        const detailedList = await Promise.all(list.map(p => fetchPokemonDetails(p.name)));
        this.allPokemon = detailedList.map(p => ({
          id: p.id,
          name: p.name,
          sprites: p.sprites,
          types: p.types,
          url: p.species.url
        }));
      } catch (e) {
        this.error = e.message || 'Unknown error';
        this.allPokemon = [];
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
          notes: ''
        };
      } catch {
        this.caughtPokemon[pokemon.name] = {
          id: null,
          name: pokemon.name,
          caughtAt: new Date().toISOString(),
          sprites: null,
          types: [],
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
  }
});
