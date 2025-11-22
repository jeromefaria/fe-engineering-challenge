<template>
  <div
    class="pokemon-card"
    tabindex="0"
    role="group"
    :aria-label="`Pokemon card for ${pokemon.name}`"
  >
    <!-- 🖼️ Pokemon Image -->
    <img
      :src="pokemon.sprites?.front_default || placeholderImage"
      :alt="`${pokemon.name} sprite`"
      class="pokemon-image"
      loading="lazy"
    />

    <!-- 📝 Pokemon Name -->
    <div class="pokemon-name">{{ pokemon.name }}</div>

    <!-- 📊 Pokemon Details -->
    <div class="pokemon-details">
      <div><span class="detail-label">Height:</span> {{ pokemon.height }}</div>
      <div><span class="detail-label">Weight:</span> {{ pokemon.weight }}</div>

      <!-- 🏷️ Pokemon Types -->
      <div class="pokemon-types">
        <span class="detail-label">Types: </span>
        <span v-if="!pokemon.types || pokemon.types.length === 0">Unknown</span>
        <span v-else>
          <span v-for="(typeObj, idx) in pokemon.types" :key="typeObj.type.name">
            {{ typeObj.type.name }}<span v-if="idx !== pokemon.types.length - 1">, </span>
          </span>
        </span>
      </div>
    </div>

    <!-- 📈 Stats List -->
    <ul class="stat-list" v-if="pokemon.stats && pokemon.stats.length">
      <li v-for="stat in pokemon.stats" :key="stat.stat.name">
        <span class="stat-label">
          {{ statLabels[stat.stat.name] || formatStatLabel(stat.stat.name) }}:
        </span>
        <span class="stat-value">{{ stat.base_stat }}</span>
      </li>
    </ul>

    <!-- 🎮 Action buttons container -->
    <div class="button-group">
      <!-- ✅ Catch Button -->
      <button
        v-if="!isCaught"
        class="btn-primary"
        type="button"
        @click="handleCatch"
        data-test="catch-btn"
        :aria-label="`Catch ${pokemon.name}`"
      >
        Catch
      </button>

      <!-- 🔓 Release Button -->
      <button
        v-else
        class="btn-secondary"
        type="button"
        @click="handleRelease"
        data-test="release-btn"
        :aria-label="`Release ${pokemon.name}`"
      >
        Release
      </button>

      <!-- 📤 Share Button -->
      <button
        class="btn-share"
        type="button"
        @click="handleShare"
        data-test="share-btn"
        :aria-label="`Share ${pokemon.name}`"
        :title="shareTooltip"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="18" cy="5" r="3"></circle>
          <circle cx="6" cy="12" r="3"></circle>
          <circle cx="18" cy="19" r="3"></circle>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
        </svg>
        Share
      </button>
    </div>

    <!-- 💬 Share feedback message -->
    <transition name="fade">
      <div v-if="shareMessage" class="share-message" :class="shareMessageClass">
        {{ shareMessage }}
      </div>
    </transition>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, ref, computed } from 'vue';
import placeholderImage from '@/assets/placeholder.png';
import { useSharePokemon } from '@/composables/useSharePokemon';
import { STAT_LABELS } from '@/constants/pokemon';

/**
 * 🎮 PokemonCard Component
 * Displays a single Pokémon with stats, image, and action buttons
 * Supports catching, releasing, and sharing Pokémon
 */

// 📥 Component Props
const props = defineProps({
  /** The Pokémon object containing all data */
  pokemon: { type: Object, required: true },
  /** Whether this Pokémon is caught */
  isCaught: { type: Boolean, default: false }
});

// 📤 Component Events
const emit = defineEmits(['catch', 'release']);

// 📤 Share composable
const { shareMessage, shareMessageClass, handleShare: shareAction } = useSharePokemon();

// 📊 Memoized stat labels for better performance
const statLabels = STAT_LABELS;

/**
 * 💬 Computed tooltip for share button
 * Provides context-aware tooltip based on caught status
 */
const shareTooltip = computed(() => {
  return props.isCaught ? 'Share this caught Pokémon!' : 'Share this Pokémon';
});

/**
 * 🏷️ Format stat label for display
 * Capitalizes first letter and converts hyphens to spaces
 *
 * @param {string} label - Raw stat label
 * @returns {string} Formatted label
 */
function formatStatLabel(label) {
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * ✅ Handle catching the Pokémon
 * Emits catch event to parent component
 */
function handleCatch() {
  emit('catch', props.pokemon);
}

/**
 * 🔓 Handle releasing the Pokémon
 * Emits release event to parent component
 */
function handleRelease() {
  emit('release', props.pokemon);
}

/**
 * 📤 Handle sharing the Pokémon
 * Uses composable to share with proper feedback
 */
async function handleShare() {
  await shareAction(props.pokemon, props.isCaught);
}
</script>

<style scoped>
/*
 * 🎨 Component-Specific Styles
 * Most styles are now centralized in components.css
 * Only component-unique styles remain here
 */

/* No additional scoped styles needed - all moved to components.css */
</style>
