<script setup>
import { fetchPokemonList, fetchPokemonDetails } from '@/api/pokemon.api';

const pokemonList = fetchPokemonList();
const pokemonDetails = fetchPokemonDetails('bulbasaur');

pokemonList.then(res => console.debug({ pokemonList: res }));
pokemonDetails.then(res => console.debug({ pokemonDetails: res }));
</script>

<template>
  <h1>You did it!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
</template>

<style scoped></style>
