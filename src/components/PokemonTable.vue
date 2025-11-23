<template>
  <div class="table-container">
    <table class="pokemon-table">
      <caption class="sr-only">
        Pokemon list with stats and actions
      </caption>
      <thead>
        <tr>
          <th scope="col" v-if="showCheckboxes">
            <input
              type="checkbox"
              :checked="allSelected"
              @change="toggleSelectAll"
              aria-label="Select all Pokemon"
              data-test="select-all"
            />
          </th>
          <th scope="col">Image</th>
          <th scope="col">Name</th>
          <th scope="col">Height</th>
          <th scope="col">Weight</th>
          <th scope="col">Types</th>
          <th scope="col">HP</th>
          <th scope="col">Attack</th>
          <th scope="col">Defense</th>
          <th scope="col">Sp. Atk</th>
          <th scope="col">Sp. Def</th>
          <th scope="col">Speed</th>
          <th scope="col" v-if="showCaughtAt">Caught At</th>
          <th scope="col" v-if="showNotes">Notes</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="pokemon in pokemonList"
          :key="pokemon.id"
          :data-test="`pokemon-row-${pokemon.name}`"
        >
          <td v-if="showCheckboxes">
            <input
              type="checkbox"
              :value="pokemon.name"
              :checked="isSelected(pokemon.name)"
              @change="toggleSelection(pokemon.name)"
              :aria-label="`Select ${pokemon.name}`"
              :data-test="`checkbox-${pokemon.name}`"
            />
          </td>
          <td class="image-cell">
            <img
              :src="pokemon.sprites?.front_default || placeholderImage"
              :alt="`${pokemon.name} sprite`"
              class="pokemon-sprite"
              loading="lazy"
            />
          </td>
          <td class="name-cell">{{ pokemon.name }}</td>
          <td class="stat-cell">{{ pokemon.height }}</td>
          <td class="stat-cell">{{ pokemon.weight }}</td>
          <td class="types-cell">
            <PokemonTypesList :types="pokemon.types || []" variant="badge" />
          </td>
          <td class="stat-cell">{{ getStat(pokemon, 'hp') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'attack') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'defense') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'special-attack') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'special-defense') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'speed') }}</td>
          <td v-if="showCaughtAt" class="date-cell">{{ formatDateOrDash(pokemon.caughtAt) }}</td>
          <td v-if="showNotes" class="notes-cell">
            <label :for="`notes-${pokemon.name}`" class="sr-only"
              >Notes for {{ pokemon.name }}</label
            >
            <textarea
              :id="`notes-${pokemon.name}`"
              :value="pokemon.notes || ''"
              @blur="e => handleNotesUpdate(pokemon.name, e.target.value)"
              placeholder="Add notes"
              class="notes-input"
              :aria-label="`Add notes for ${pokemon.name}`"
              :data-test="`notes-${pokemon.name}`"
            ></textarea>
          </td>
          <td class="actions-cell">
            <div class="action-buttons">
              <button
                v-if="!isPokemonCaught(pokemon.name)"
                @click="handleCatch(pokemon)"
                type="button"
                class="btn-primary btn-small"
                :data-test="`catch-${pokemon.name}`"
                :aria-label="`Catch ${pokemon.name}`"
              >
                Catch
              </button>
              <button
                v-else
                @click="handleRelease(pokemon.name)"
                type="button"
                class="btn-secondary btn-small"
                :data-test="`release-${pokemon.name}`"
                :aria-label="`Release ${pokemon.name}`"
              >
                Release
              </button>
              <button
                @click="handleShare(pokemon)"
                type="button"
                class="btn-share btn-small"
                :data-test="`share-${pokemon.name}`"
                :aria-label="`Share ${pokemon.name}`"
              >
                <ShareIcon :size="16" />
              </button>
            </div>
            <div
              v-if="shareMessages[pokemon.name]"
              class="share-message"
              :class="shareMessageClasses[pokemon.name]"
            >
              {{ shareMessages[pokemon.name] }}
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue';
import placeholderImage from '@/assets/placeholder.png';
import { useDateFormat } from '@/composables/useDateFormat';
import { useSharePokemon } from '@/composables/useSharePokemon';
import { useShareMessages } from '@/composables/useShareMessages';
import ShareIcon from '@/components/icons/ShareIcon.vue';
import PokemonTypesList from '@/components/PokemonTypesList.vue';

defineOptions({ name: 'PokemonTable' });

const props = defineProps({
  pokemonList: {
    type: Array,
    required: true,
    validator: value => {
      return value.every(
        item => item && typeof item === 'object' && 'name' in item && 'id' in item
      );
    }
  },
  isCaught: {
    type: Boolean,
    default: false
  },
  caughtPokemonMap: {
    type: Object,
    default: () => ({})
  },
  showCheckboxes: {
    type: Boolean,
    default: false
  },
  showCaughtAt: {
    type: Boolean,
    default: false
  },
  showNotes: {
    type: Boolean,
    default: false
  },
  selectedPokemonNames: {
    type: Array,
    default: () => [],
    validator: value => {
      return value.every(item => typeof item === 'string');
    }
  }
});

const emit = defineEmits([
  'catch',
  'release',
  'update-notes',
  'toggle-selection',
  'toggle-select-all'
]);

const { formatDate } = useDateFormat();
const { shareMessage, shareMessageClass, handleShare: shareAction } = useSharePokemon();
const { shareMessages, shareMessageClasses, handleShare: handleShareMessage } = useShareMessages();

const allSelected = computed(
  () =>
    props.pokemonList.length > 0 &&
    props.pokemonList.every(({ name }) => props.selectedPokemonNames.includes(name))
);

const pokemonStatsMap = computed(() =>
  props.pokemonList.reduce((acc, pokemon) => {
    acc[pokemon.name] =
      pokemon.stats?.reduce((statsAcc, { stat, base_stat }) => {
        statsAcc[stat.name] = base_stat;
        return statsAcc;
      }, {}) ?? {};
    return acc;
  }, {})
);

const isPokemonCaught = pokemonName =>
  Object.keys(props.caughtPokemonMap).length > 0
    ? !!props.caughtPokemonMap[pokemonName]
    : props.isCaught;

const getStat = (pokemon, statName) => pokemonStatsMap.value[pokemon.name]?.[statName] ?? '-';

const formatDateOrDash = dateString => formatDate(dateString) || '-';

const isSelected = pokemonName => props.selectedPokemonNames.includes(pokemonName);
const toggleSelection = pokemonName => emit('toggle-selection', pokemonName);
const toggleSelectAll = () => emit('toggle-select-all');
const handleCatch = pokemon => emit('catch', pokemon);
const handleRelease = pokemonName => emit('release', pokemonName);
const handleNotesUpdate = (pokemonName, notes) => emit('update-notes', pokemonName, notes);
const handleShare = pokemon =>
  handleShareMessage(pokemon, shareAction, { shareMessage, shareMessageClass }, props.isCaught);
</script>

<style scoped>
.btn-share.btn-small {
  background: linear-gradient(135deg, var(--pokemon-blue) 0%, var(--pokemon-blue-light) 100%);
  padding: 0.375rem;
  min-width: 36px;
}

.share-message {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 0.375rem;
  padding: 0.375rem 0.625rem;
  font-size: 0.8125rem;
  white-space: nowrap;
  z-index: 10;
}
</style>
