import axios from 'axios';
import { API_CONFIG } from '@/constants/pokemon';
import { ApiError, NetworkError, logError } from '@/utils/errors';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://pokeapi.co/api/v2';

// Configure axios defaults
axios.defaults.timeout = 30000; // 30 second timeout

/**
 * 🛡️ Handle API errors and convert to typed errors
 */
const handleApiError = (error, context) => {
  logError(error, context);

  // Network/connection errors
  if (!error.response) {
    throw new NetworkError(error.message, error);
  }

  // API errors with response
  const statusCode = error.response?.status;
  const message = error.response?.data?.message || error.message;

  throw new ApiError(`API Error: ${message}`, statusCode, error);
};

/**
 * 📋 Fetch list of Pokémon
 *
 * @param {number} limit - Number of Pokémon to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} List of Pokémon
 * @throws {ApiError|NetworkError} On failure
 */
export async function fetchPokemonList(
  limit = API_CONFIG.POKEMON_LIMIT,
  offset = API_CONFIG.DEFAULT_OFFSET
) {
  try {
    const params = { params: { limit, offset } };
    const response = await axios.get(`${BASE_URL}/pokemon`, params);

    if (!response.data?.results) {
      throw new ApiError('Invalid response format from API');
    }

    return response.data.results;
  } catch (error) {
    handleApiError(error, 'fetchPokemonList');
  }
}

/**
 * 🔍 Fetch details for a specific Pokémon
 *
 * @param {string|number} identifier - Pokémon name or ID
 * @returns {Promise<Object>} Pokémon details
 * @throws {ApiError|NetworkError} On failure
 */
export async function fetchPokemonDetails(identifier) {
  try {
    if (!identifier) {
      throw new ApiError('Pokemon identifier is required');
    }

    const response = await axios.get(`${BASE_URL}/pokemon/${identifier}`);

    if (!response.data) {
      throw new ApiError(`No data returned for Pokémon: ${identifier}`);
    }

    return response.data;
  } catch (error) {
    handleApiError(error, `fetchPokemonDetails(${identifier})`);
  }
}

/**
 * 🏷️ Fetch all Pokémon types
 *
 * @returns {Promise<Array<string>>} List of type names
 * @throws {ApiError|NetworkError} On failure
 */
export async function fetchAllTypes() {
  try {
    const response = await axios.get(`${BASE_URL}/type`);

    if (!response.data?.results) {
      throw new ApiError('Invalid response format for types');
    }

    const filtered = response.data.results.filter(
      type => type.name !== 'unknown' && type.name !== 'shadow'
    );

    return filtered.map(type => type.name);
  } catch (error) {
    handleApiError(error, 'fetchAllTypes');
  }
}

/**
 * 🔄 Retry function with exponential backoff
 *
 * @param {Function} fn - Function to retry
 * @param {number} retries - Number of retry attempts
 * @param {number} delay - Initial delay in ms
 * @returns {Promise<any>} Result of the function
 */
export async function retryWithBackoff(fn, retries = 3, delay = 1000) {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0 || !isNetworkError(error)) {
      throw error;
    }

    // Wait with exponential backoff
    await new Promise(resolve => setTimeout(resolve, delay));

    // Retry with increased delay
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}

/**
 * 🌐 Check if error is network-related
 */
const isNetworkError = error => {
  return !error.response && (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK');
};
