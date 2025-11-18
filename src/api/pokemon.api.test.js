import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';
import { fetchPokemonList, fetchPokemonDetails } from './pokemon.api.js';

// Mock axios
vi.mock('axios');

describe('Pokémon API service', () => {
  it('fetches list of Pokémon', async () => {
    // Arrange
    const mockData = {
      data: {
        results: [{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }]
      }
    };
    axios.get.mockResolvedValueOnce(mockData);

    // Act
    const result = await fetchPokemonList(1);

    // Assert
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('/pokemon'), {
      params: { limit: 1, offset: 0 }
    });
    expect(result).toEqual(mockData.data.results);
  });

  it('fetches Pokémon details', async () => {
    const pokemonName = 'bulbasaur';
    const mockData = {
      id: 1,
      name: 'bulbasaur',
      height: 7,
      weight: 69
    };
    axios.get.mockResolvedValueOnce(mockData);

    const result = await fetchPokemonDetails(pokemonName);

    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining(`/pokemon/${pokemonName}`));
    expect(result).toEqual(mockData.data);
  });

  it('throws error on failure fetching list', async () => {
    axios.get.mockRejectedValueOnce(new Error('Network error'));
    await expect(fetchPokemonList()).rejects.toThrow('Network error');
  });

  it('throws error on failure fetching details', async () => {
    axios.get.mockRejectedValueOnce(new Error('Not Found'));
    await expect(fetchPokemonDetails('invalid')).rejects.toThrow('Not Found');
  });
});
