// src/api/pokemon.api.js
import axios from 'axios';

// Use Vite environment variable (VITE_API_BASE_URL) defined in .env
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://pokeapi.co/api/v2';

/**
 * Fetch a paginated list of Pokémon (default 151)
 * @param {number} limit - Number of Pokémon to fetch
 * @param {number} offset - Pagination offset
 * @returns {Promise<Array>} List of Pokémon
 */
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

/**
 * Fetch detailed info about a single Pokémon by name or ID
 * @param {string|number} identifier - Pokémon name or ID
 * @returns {Promise<Object>} Pokémon details object
 */
export async function fetchPokemonDetails(identifier) {
  try {
    const response = await axios.get(`${BASE_URL}/pokemon/${identifier}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch Pokémon details for ${identifier}:`, error);
    throw error;
  }
}
