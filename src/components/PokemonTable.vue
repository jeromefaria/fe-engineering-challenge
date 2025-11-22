<template>
  <div class="table-container">
    <table class="pokemon-table" role="table">
      <thead>
        <tr>
          <th v-if="showCheckboxes">
            <input
              type="checkbox"
              :checked="allSelected"
              @change="toggleSelectAll"
              aria-label="Select all Pokemon"
              data-test="select-all"
            />
          </th>
          <th>Image</th>
          <th>Name</th>
          <th>Height</th>
          <th>Weight</th>
          <th>Types</th>
          <th>HP</th>
          <th>Attack</th>
          <th>Defense</th>
          <th>Sp. Atk</th>
          <th>Sp. Def</th>
          <th>Speed</th>
          <th v-if="showCaughtAt">Caught At</th>
          <th v-if="showNotes">Notes</th>
          <th>Actions</th>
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
            <span
              v-for="(typeObj, idx) in pokemon.types"
              :key="typeObj.type.name"
              class="type-badge"
            >
              {{ typeObj.type.name }}<span v-if="idx !== pokemon.types.length - 1">, </span>
            </span>
          </td>
          <td class="stat-cell">{{ getStat(pokemon, 'hp') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'attack') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'defense') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'special-attack') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'special-defense') }}</td>
          <td class="stat-cell">{{ getStat(pokemon, 'speed') }}</td>
          <td v-if="showCaughtAt" class="date-cell">{{ formatDate(pokemon.caughtAt) }}</td>
          <td v-if="showNotes" class="notes-cell">
            <textarea
              :value="pokemon.notes || ''"
              @blur="e => handleNotesUpdate(pokemon.name, e.target.value)"
              placeholder="Add notes"
              class="notes-input"
              :data-test="`notes-${pokemon.name}`"
            ></textarea>
          </td>
          <td class="actions-cell">
            <div class="action-buttons">
              <button
                v-if="!isPokemonCaught(pokemon.name)"
                @click="handleCatch(pokemon)"
                class="btn-primary btn-small"
                :data-test="`catch-${pokemon.name}`"
                :aria-label="`Catch ${pokemon.name}`"
              >
                Catch
              </button>
              <button
                v-else
                @click="handleRelease(pokemon.name)"
                class="btn-secondary btn-small"
                :data-test="`release-${pokemon.name}`"
                :aria-label="`Release ${pokemon.name}`"
              >
                Release
              </button>
              <button
                @click="handleShare(pokemon)"
                class="btn-share btn-small"
                :data-test="`share-${pokemon.name}`"
                :title="`Share ${pokemon.name}!`"
                :aria-label="`Share ${pokemon.name}`"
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
import { defineProps, defineEmits, computed, reactive } from 'vue';
import placeholderImage from '@/assets/placeholder.png';
import { sharePokemon } from '@/utils/share';
import { SHARE_MESSAGES, TIMINGS } from '@/constants/pokemon';

defineOptions({ name: 'PokemonTable' });

const props = defineProps({
  pokemonList: {
    type: Array,
    required: true,
    validator: value => {
      // Ensure all items have required pokemon properties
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
      // Ensure all items are strings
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

const shareMessages = reactive({});
const shareMessageClasses = reactive({});

const allSelected = computed(() => {
  if (props.pokemonList.length === 0) return false;
  return props.pokemonList.every(p => props.selectedPokemonNames.includes(p.name));
});

function isPokemonCaught(pokemonName) {
  // If caughtPokemonMap is provided, use it for per-pokemon status
  if (Object.keys(props.caughtPokemonMap).length > 0) {
    return !!props.caughtPokemonMap[pokemonName];
  }
  // Otherwise fall back to the single isCaught prop (for MyPokedex where all are caught)
  return props.isCaught;
}

function getStat(pokemon, statName) {
  const stat = pokemon.stats?.find(s => s.stat.name === statName);
  return stat ? stat.base_stat : '-';
}

function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function isSelected(pokemonName) {
  return props.selectedPokemonNames.includes(pokemonName);
}

function toggleSelection(pokemonName) {
  emit('toggle-selection', pokemonName);
}

function toggleSelectAll() {
  emit('toggle-select-all');
}

function handleCatch(pokemon) {
  emit('catch', pokemon);
}

function handleRelease(pokemonName) {
  emit('release', pokemonName);
}

function handleNotesUpdate(pokemonName, notes) {
  emit('update-notes', pokemonName, notes);
}

async function handleShare(pokemon) {
  try {
    const result = await sharePokemon(pokemon, props.isCaught);
    if (result.success) {
      const message =
        result.method === 'native'
          ? SHARE_MESSAGES.SUCCESS_NATIVE
          : SHARE_MESSAGES.SUCCESS_CLIPBOARD;
      showShareMessage(pokemon.name, message, 'success');
    } else {
      showShareMessage(pokemon.name, result.error || SHARE_MESSAGES.ERROR_FAILED, 'error');
    }
  } catch (error) {
    showShareMessage(pokemon.name, SHARE_MESSAGES.ERROR_FAILED, 'error');
  }
}

function showShareMessage(pokemonName, message, type) {
  shareMessages[pokemonName] = message;
  shareMessageClasses[pokemonName] = type;
  setTimeout(() => {
    shareMessages[pokemonName] = '';
  }, TIMINGS.SHARE_MESSAGE_DURATION);
}
</script>

<style scoped>
/* Component-specific styles - global table styles in styles.css */

/* Table-specific share button uses blue instead of green */
.btn-share.btn-small {
  background: linear-gradient(135deg, var(--pokemon-blue) 0%, var(--pokemon-blue-light) 100%);
  padding: 0.375rem;
  min-width: 36px;
}

/* Table share messages are positioned absolutely */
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
