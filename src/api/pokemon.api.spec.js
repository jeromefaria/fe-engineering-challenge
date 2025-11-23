import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { fetchPokemonList, fetchPokemonDetails, fetchAllTypes } from './pokemon.api';

vi.mock('axios');

describe('pokemon.api - Pokemon API Functions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createMockPokemonList = (count = 2) => ({
    data: {
      results: Array.from({ length: count }, (_, i) => ({
        name: `pokemon-${i + 1}`,
        url: `https://pokeapi.co/api/v2/pokemon/${i + 1}/`
      }))
    }
  });

  const createMockPokemonDetails = (overrides = {}) => ({
    data: {
      id: 1,
      name: 'bulbasaur',
      sprites: { front_default: 'https://example.com/sprite.png' },
      types: [{ type: { name: 'grass' } }],
      height: 7,
      weight: 69,
      stats: [
        { stat: { name: 'hp' }, base_stat: 45 },
        { stat: { name: 'attack' }, base_stat: 49 }
      ],
      ...overrides
    }
  });

  const createMockTypesList = (types = ['grass', 'fire', 'water']) => ({
    data: {
      results: types.map(type => ({
        name: type,
        url: `https://pokeapi.co/api/v2/type/${type}/`
      }))
    }
  });

  describe('fetchPokemonList', () => {
    it('should fetch pokemon list with default limit', async () => {
      const mockList = createMockPokemonList(2);
      axios.get.mockResolvedValueOnce(mockList);

      const result = await fetchPokemonList(96);

      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/pokemon'), {
        params: { limit: 96, offset: 0 }
      });
      expect(result).toEqual(mockList.data.results);
      expect(result).toHaveLength(2);
    });

    it('should fetch pokemon list with custom limit and offset', async () => {
      const mockList = createMockPokemonList(10);
      axios.get.mockResolvedValueOnce(mockList);
      const result = await fetchPokemonList(10, 20);
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/pokemon'), {
        params: { limit: 10, offset: 20 }
      });
      expect(result).toEqual(mockList.data.results);
    });

    it('should handle empty pokemon list response', async () => {
      axios.get.mockResolvedValueOnce({ data: { results: [] } });
      const result = await fetchPokemonList(96);
      expect(result).toEqual([]);
    });

    it('should throw ApiError when API returns error status', async () => {
      const apiError = {
        response: { status: 404, data: { message: 'Not found' } },
        message: 'Request failed with status code 404'
      };
      axios.get.mockRejectedValueOnce(apiError);
      await expect(fetchPokemonList(96)).rejects.toThrow();
    });

    it('should throw NetworkError when network fails', async () => {
      const networkError = new Error('Network Error');
      networkError.code = 'ERR_NETWORK';
      axios.get.mockRejectedValueOnce(networkError);
      await expect(fetchPokemonList(96)).rejects.toThrow();
    });
  });

  describe('fetchPokemonDetails', () => {
    it('should fetch pokemon details by name', async () => {
      const mockDetails = createMockPokemonDetails();
      axios.get.mockResolvedValueOnce(mockDetails);
      const result = await fetchPokemonDetails('bulbasaur');
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/pokemon/bulbasaur'));
      expect(result).toEqual(mockDetails.data);
      expect(result.name).toBe('bulbasaur');
    });

    it('should fetch pokemon details by id', async () => {
      const mockDetails = createMockPokemonDetails({ id: 25, name: 'pikachu' });
      axios.get.mockResolvedValueOnce(mockDetails);
      const result = await fetchPokemonDetails(25);
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/pokemon/25'));
      expect(result.id).toBe(25);
    });

    it('should include all pokemon details in response', async () => {
      const mockDetails = createMockPokemonDetails();
      axios.get.mockResolvedValueOnce(mockDetails);
      const result = await fetchPokemonDetails('bulbasaur');
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('name');
      expect(result).toHaveProperty('sprites');
      expect(result).toHaveProperty('types');
      expect(result).toHaveProperty('height');
      expect(result).toHaveProperty('weight');
      expect(result).toHaveProperty('stats');
    });

    it('should throw error when pokemon not found', async () => {
      const notFoundError = {
        response: { status: 404 },
        message: 'Pokemon not found'
      };
      axios.get.mockRejectedValueOnce(notFoundError);
      await expect(fetchPokemonDetails('nonexistent')).rejects.toThrow();
    });

    it('should handle network errors gracefully', async () => {
      const networkError = new Error('Network timeout');
      axios.get.mockRejectedValueOnce(networkError);
      await expect(fetchPokemonDetails('bulbasaur')).rejects.toThrow();
    });
  });

  describe('fetchAllTypes', () => {
    it('should fetch all pokemon types', async () => {
      const mockTypes = createMockTypesList(['grass', 'fire', 'water']);
      axios.get.mockResolvedValueOnce(mockTypes);
      const result = await fetchAllTypes();
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/type'));
      expect(result).toEqual(['grass', 'fire', 'water']);
    });

    it('should filter out "unknown" type from results', async () => {
      const mockTypes = createMockTypesList(['grass', 'fire', 'unknown', 'water']);
      axios.get.mockResolvedValueOnce(mockTypes);
      const result = await fetchAllTypes();
      expect(result).not.toContain('unknown');
      expect(result).toEqual(['grass', 'fire', 'water']);
    });

    it('should filter out "shadow" type from results', async () => {
      const mockTypes = createMockTypesList(['grass', 'shadow', 'fire', 'water']);
      axios.get.mockResolvedValueOnce(mockTypes);
      const result = await fetchAllTypes();
      expect(result).not.toContain('shadow');
      expect(result).toEqual(['grass', 'fire', 'water']);
    });

    it('should filter out both "unknown" and "shadow" types', async () => {
      const mockTypes = createMockTypesList(['grass', 'unknown', 'fire', 'shadow', 'water']);
      axios.get.mockResolvedValueOnce(mockTypes);
      const result = await fetchAllTypes();
      expect(result).not.toContain('unknown');
      expect(result).not.toContain('shadow');
      expect(result).toEqual(['grass', 'fire', 'water']);
    });

    it('should return empty array when no valid types exist', async () => {
      const mockTypes = createMockTypesList(['unknown', 'shadow']);
      axios.get.mockResolvedValueOnce(mockTypes);
      const result = await fetchAllTypes();
      expect(result).toEqual([]);
    });

    it('should handle empty types list', async () => {
      axios.get.mockResolvedValueOnce({ data: { results: [] } });
      const result = await fetchAllTypes();
      expect(result).toEqual([]);
    });

    it('should throw error when API request fails', async () => {
      const error = new Error('API request failed');
      axios.get.mockRejectedValueOnce(error);
      await expect(fetchAllTypes()).rejects.toThrow('API request failed');
    });

    it('should throw error when network is unavailable', async () => {
      const networkError = new Error('Network Error');
      networkError.code = 'ERR_NETWORK';
      axios.get.mockRejectedValueOnce(networkError);
      await expect(fetchAllTypes()).rejects.toThrow();
    });
  });
});
