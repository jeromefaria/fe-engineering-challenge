import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import { fetchPokemonList, fetchPokemonDetails, fetchAllTypes } from './pokemon.api';

vi.mock('axios');

describe('pokemon.api', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches pokemon list successfully', async () => {
    const mockList = {
      data: {
        results: [
          { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
          { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' }
        ]
      }
    };

    axios.get.mockResolvedValueOnce(mockList);

    const result = await fetchPokemonList(49);
    const params = { params: { limit: 49, offset: 0 } };

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/pokemon'), params);
    expect(result).toEqual(mockList.data.results);
  });

  it('fetches pokemon details successfully', async () => {
    const mockDetails = {
      data: {
        id: 1,
        name: 'bulbasaur',
        sprites: { front_default: 'sprite-url' },
        types: [{ type: { name: 'grass' } }]
      }
    };

    axios.get.mockResolvedValueOnce(mockDetails);

    const details = await fetchPokemonDetails('bulbasaur');

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/pokemon/bulbasaur'));
    expect(details).toEqual(mockDetails.data);
  });

  it('fetches all types successfully, filtering out "unknown" and "shadow"', async () => {
    const mockTypes = {
      data: {
        results: [
          { name: 'grass', url: 'url1' },
          { name: 'fire', url: 'url2' },
          { name: 'unknown', url: 'url3' },
          { name: 'shadow', url: 'url4' }
        ]
      }
    };

    axios.get.mockResolvedValueOnce(mockTypes);

    const types = await fetchAllTypes();

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/type'));
    expect(types).toEqual(['grass', 'fire']);
  });

  it('throws error if fetching types fails', async () => {
    axios.get.mockRejectedValueOnce(new Error('Fetch failed'));
    await expect(fetchAllTypes()).rejects.toThrow('Fetch failed');
  });
});
