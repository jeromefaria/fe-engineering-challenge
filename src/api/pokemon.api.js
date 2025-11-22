import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://pokeapi.co/api/v2';

export async function fetchPokemonList(limit = 49, offset = 0) {
  try {
    const params = { params: { limit, offset } };
    const response = await axios.get(`${BASE_URL}/pokemon`, params);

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

export async function fetchAllTypes() {
  try {
    const response = await axios.get(`${BASE_URL}/type`);
    const filtered = response.data.results.filter(
      type => type.name !== 'unknown' && type.name !== 'shadow'
    );

    return filtered.map(type => type.name);
  } catch (error) {
    console.error('Failed to fetch Pokémon types:', error);

    throw error;
  }
}
