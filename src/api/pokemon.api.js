import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://pokeapi.co/api/v2';

export async function fetchPokemonList(limit = 151, offset = 0) {
  try {
    const response = await axios.get(`${BASE_URL}/pokemon`, {
      params: { limit, offset }
    });
    return response.data.results;
  } catch (error) {
    console.error('Failed to fetch Pokémon list:', error);
    throw error;
  }
}

export async function fetchPokemonDetails(identifier) {
  try {
    const response = await axios.get(`${BASE_URL}/pokemon/${identifier}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch Pokémon details for ${identifier}:`, error);
    throw error;
  }
}
