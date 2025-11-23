<template>
  <div
    class="pokemon-card"
    tabindex="0"
    role="group"
    :aria-label="`Pokemon card for ${pokemon.name}`"
  >
    <div class="pokemon-card__image-wrapper">
      <img
        :src="pokemon.sprites?.front_default || placeholderImage"
        :alt="`${pokemon.name} sprite`"
        class="pokemon-card__image"
        loading="lazy"
      />
    </div>

    <h3 class="pokemon-card__name">{{ pokemon.name }}</h3>

    <div class="pokemon-card__details">
      <div><span class="detail-label">Height:</span> {{ pokemon.height }}</div>
      <div><span class="detail-label">Weight:</span> {{ pokemon.weight }}</div>

      <div class="pokemon-card__types">
        <span class="detail-label">Types: </span>
        <PokemonTypesList :types="pokemon.types || []" />
      </div>

      <div v-if="pokemon.caughtAt" class="pokemon-card__caught-at">
        <span class="detail-label">Caught At:</span>
        {{ formatDate(pokemon.caughtAt) }}
      </div>
    </div>

    <ul class="stat-list" v-if="pokemon.stats && pokemon.stats.length">
      <li v-for="stat in pokemon.stats" :key="stat.stat.name">
        <span class="stat-label">{{ formatStatLabel(stat.stat.name) }}: </span>
        <span class="stat-value">{{ stat.base_stat }}</span>
      </li>
    </ul>

    <div class="button-group">
      <button
        v-if="!isCaught"
        class="button button--primary"
        type="button"
        @click="handleCatch"
        data-test="catch-btn"
        :aria-label="`Catch ${pokemon.name}`"
      >
        Catch
      </button>

      <button
        v-else
        class="button button--secondary"
        type="button"
        @click="handleRelease"
        data-test="release-btn"
        :aria-label="`Release ${pokemon.name}`"
      >
        Release
      </button>

      <button
        class="button button--share"
        type="button"
        @click="handleShare"
        data-test="share-btn"
        :aria-label="`Share ${pokemon.name}`"
        :title="shareTooltip"
      >
        <ShareIcon :size="16" />
        Share
      </button>
    </div>

    <transition name="fade">
      <div v-if="shareMessage" class="share-message" :class="shareMessageClass">
        {{ shareMessage }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue';
import placeholderImage from '@/assets/placeholder.png';
import { useSharePokemon } from '@/composables/useSharePokemon';
import { useDateFormat } from '@/composables/useDateFormat';
import { formatStatLabel } from '@/utils/pokemon';
import ShareIcon from '@/components/icons/ShareIcon.vue';
import PokemonTypesList from '@/components/PokemonTypesList.vue';

const props = defineProps({
  pokemon: { type: Object, required: true },
  isCaught: { type: Boolean, default: false }
});
const emit = defineEmits(['catch', 'release']);
const { shareMessage, shareMessageClass, handleShare: shareAction } = useSharePokemon();
const { formatDate } = useDateFormat();
const shareTooltip = computed(() =>
  props.isCaught ? 'Share this caught Pokémon!' : 'Share this Pokémon'
);
const handleCatch = () => emit('catch', props.pokemon);
const handleRelease = () => emit('release', props.pokemon);
const handleShare = async () => await shareAction(props.pokemon, props.isCaught);
</script>
