import axios from 'axios';
import { API_CONFIG } from '@/constants/pokemon';
import { ApiError, NetworkError, logError } from '@/utils/errors';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://pokeapi.co/api/v2';

axios.defaults.timeout = 30000;

const handleApiError = (error, context) => {
  logError(error, context);
  if (!error.response) throw new NetworkError(error.message, error);

  const { status: statusCode, data } = error.response;
  const message = data?.message || error.message;

  throw new ApiError(`API Error: ${message}`, statusCode, error);
};

/**
 * Fetch list of Pokémon
 * @throws {ApiError|NetworkError}
 */
export async function fetchPokemonList(
  limit = API_CONFIG.POKEMON_LIMIT,
  offset = API_CONFIG.DEFAULT_OFFSET
) {
  try {
    const { data } = await axios.get(`${BASE_URL}/pokemon`, { params: { limit, offset } });
    if (!data?.results) throw new ApiError('Invalid response format from API');

    return data.results;
  } catch (error) {
    handleApiError(error, 'fetchPokemonList');
  }
}

/**
 * Fetch details for a specific Pokémon
 * @param {string|number} identifier - Pokémon name or ID
 * @throws {ApiError|NetworkError}
 */
export async function fetchPokemonDetails(identifier) {
  try {
    if (!identifier) throw new ApiError('Pokemon identifier is required');

    const { data } = await axios.get(`${BASE_URL}/pokemon/${identifier}`);
    if (!data) throw new ApiError(`No data returned for Pokémon: ${identifier}`);

    return data;
  } catch (error) {
    handleApiError(error, `fetchPokemonDetails(${identifier})`);
  }
}

/**
 * Fetch all Pokémon types
 * @throws {ApiError|NetworkError}
 */
export async function fetchAllTypes() {
  try {
    const { data } = await axios.get(`${BASE_URL}/type`);
    if (!data?.results) throw new ApiError('Invalid response format for types');

    return data.results.reduce(
      (acc, { name }) => (name !== 'unknown' && name !== 'shadow' ? [...acc, name] : acc),
      []
    );
  } catch (error) {
    handleApiError(error, 'fetchAllTypes');
  }
}

/**
 * Retry function with exponential backoff for network errors only
 */
const isNetworkError = error =>
  !error.response && (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK');

export async function retryWithBackoff(fn, retries = 3, delay = 1000) {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0 || !isNetworkError(error)) throw error;
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}
