import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import MyPokedex from './MyPokedex.vue';
import placeholderImage from '@/assets/placeholder.png';
import { exportCaughtPokemonToCSV } from '@/utils/csv';
import { usePokedexStore } from '@/stores/pokedex.store';

vi.mock('@/utils/csv', () => ({
  exportCaughtPokemonToCSV: vi.fn()
}));

const mockShowInfo = vi.fn();
vi.mock('@/composables/useNotification', () => ({
  useNotification: () => ({
    showInfo: mockShowInfo,
    showError: vi.fn(),
    showSuccess: vi.fn()
  })
}));

function setupLocalStorageMock() {
  const store = {};

  return {
    getItem: vi.fn(key => store[key] ?? null),
    setItem: vi.fn((key, value) => {
      store[key] = value;
    }),
    removeItem: vi.fn(key => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key]);
    }),
    _store: store
  };
}

const exampleCaughtPokemon = [
  {
    id: 1,
    name: 'bulbasaur',
    caughtAt: '2025-11-18T17:00:00.000Z',
    notes: 'Starter',
    sprites: {
      front_default:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png'
    },
    stats: [
      { stat: { name: 'hp' }, base_stat: 45 },
      { stat: { name: 'attack' }, base_stat: 49 }
    ],
    height: 7,
    types: [{ type: { name: 'grass' } }]
  },
  {
    id: 2,
    name: 'ivysaur',
    caughtAt: '2025-11-18T18:00:00.000Z',
    notes: '',
    sprites: null,
    stats: [
      { stat: { name: 'hp' }, base_stat: 60 },
      { stat: { name: 'attack' }, base_stat: 62 }
    ],
    height: 10,
    types: [{ type: { name: 'grass' } }]
  }
];

describe('MyPokedex.vue', () => {
  let localStorageMock;

  beforeEach(() => {
    vi.resetModules();

    localStorageMock = setupLocalStorageMock();
    vi.stubGlobal('localStorage', localStorageMock);
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true,
      configurable: true
    });
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders caught Pokémon images, notes, placeholders, and stats properly', async () => {
    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).toContain('ivysaur');
    expect(wrapper.text()).toContain('HP:');
    expect(wrapper.text()).toContain('45');
    expect(wrapper.text()).toContain('Attack:');
    expect(wrapper.text()).toContain('49');

    const textareas = wrapper.findAll('textarea');

    expect(textareas.length).toBe(exampleCaughtPokemon.length);
    expect(textareas[0].element.value).toBe('Starter');
    expect(textareas[1].element.value).toBe('');

    const imgs = wrapper.findAll('img');

    expect(imgs.length).toBe(exampleCaughtPokemon.length);
    expect(imgs[0].attributes('src')).toBe(exampleCaughtPokemon[0].sprites.front_default);
    expect(imgs[1].attributes('src')).toBe(placeholderImage);
    expect(wrapper.text()).toContain('Caught on:');
  });

  it('renders empty state when no Pokémon caught', async () => {
    const freshStorageMock = setupLocalStorageMock();
    vi.stubGlobal('localStorage', freshStorageMock);
    Object.defineProperty(globalThis, 'localStorage', {
      value: freshStorageMock,
      writable: true,
      configurable: true
    });

    const pinia = createPinia();
    setActivePinia(pinia);

    const store = usePokedexStore();

    store.$state.caughtPokemon = {};
    store.$state.allPokemon = [];
    store.$state.loading = false;
    store.$state.error = null;

    localStorage.clear();

    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain("You haven't caught any Pokémon yet.");
  });

  it('filters Pokémon by name', async () => {
    vi.useFakeTimers();

    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const nameInput = wrapper.find('[data-test="search-input"]');

    await nameInput.setValue('bulb');

    vi.advanceTimersByTime(300);

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('bulbasaur');
    expect(wrapper.text()).not.toContain('ivysaur');

    await nameInput.setValue('');

    vi.advanceTimersByTime(300);

    await wrapper.vm.$nextTick();

    vi.useRealTimers();
  });

  it('filters Pokémon by type', async () => {
    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const selects = wrapper.findAll('select');

    await selects[0].setValue('grass');
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    expect(selects[0].element.value).toBe('grass');
  });

  it('sorts Pokémon by height descending', async () => {
    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};
    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const selects = wrapper.findAll('select');

    await selects[2].setValue('height');
    await selects[3].setValue('desc');
    await wrapper.vm.$nextTick();

    const cards = wrapper.findAll('.pokemon-card');

    expect(cards[0].text()).toContain('ivysaur');
    expect(cards[1].text()).toContain('bulbasaur');
  });

  it('sorts Pokémon by caughtAt ascending', async () => {
    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const selects = wrapper.findAll('select');

    await selects[2].setValue('caughtAt');
    await selects[3].setValue('asc');
    await wrapper.vm.$nextTick();

    const cards = wrapper.findAll('.pokemon-card');

    expect(cards[0].text()).toContain('bulbasaur');
  });

  it('calls uncatchPokemon when clicking Release button and removes entry, persists to localStorage', async () => {
    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const cards = wrapper.findAll('.pokemon-card');
    const cardButtons = cards.map(card => card.find('button.btn-secondary'));

    expect(cardButtons.length).toBe(exampleCaughtPokemon.length);

    await cardButtons[0].trigger('click');

    expect(store.uncatchPokemon).toHaveBeenCalledWith('bulbasaur');
    expect(mockShowInfo).toHaveBeenCalledWith('bulbasaur released');

    await wrapper.vm.$nextTick();

    expect(wrapper.text()).not.toContain('bulbasaur');
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'mypokedex-caught',
      expect.stringMatching(/ivysaur/)
    );
  });

  it('performs bulk release and persists', async () => {
    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const checks = wrapper.findAll('input.select-checkbox');

    await checks[0].setValue(true);
    await checks[1].setValue(true);
    await wrapper.vm.$nextTick();

    const bulkBtn = wrapper.find('button[data-test="bulk-release"]');

    await bulkBtn.trigger('click');

    expect(store.uncatchPokemon).toHaveBeenCalledWith('bulbasaur');
    expect(store.uncatchPokemon).toHaveBeenCalledWith('ivysaur');
    expect(mockShowInfo).toHaveBeenCalledWith('2 Pokémon released');
    expect(localStorage.setItem).toHaveBeenCalledWith('mypokedex-caught', JSON.stringify({}));
  });

  it('calls updateNotes on textarea blur and persists', async () => {
    vi.useFakeTimers();

    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const textareas = wrapper.findAll('textarea');

    expect(textareas.length).toBe(exampleCaughtPokemon.length);

    await textareas[0].setValue('Updated note');
    await textareas[0].trigger('blur');

    expect(store.updateNotes).toHaveBeenCalledWith('bulbasaur', 'Updated note');

    vi.advanceTimersByTime(500);

    expect(localStorage.setItem).toHaveBeenCalledWith(
      'mypokedex-caught',
      expect.stringMatching(/Updated note/)
    );

    vi.useRealTimers();
  });

  it('calls CSV export utility on Export button click', async () => {
    const pinia = createPinia();

    setActivePinia(pinia);

    const store = usePokedexStore();
    const newCaught = {};

    exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
    store.$patch({ caughtPokemon: newCaught });
    vi.spyOn(store, 'uncatchPokemon');
    vi.spyOn(store, 'updateNotes');

    const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    const exportButton = wrapper.find('button.export-button');

    expect(exportButton.exists()).toBe(true);

    await exportButton.trigger('click');

    expect(exportCaughtPokemonToCSV).toHaveBeenCalledWith(store.caughtPokemonList);
  });

  describe('View Mode Toggle', () => {
    it('defaults to grid view', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'grid' });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      expect(wrapper.find('.grid').exists()).toBe(true);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(false);
    });

    it('shows table view when viewMode is table', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'table' });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      expect(wrapper.find('.grid').exists()).toBe(false);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(true);
    });

    it('has view toggle buttons in toolbar', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'grid' });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      const gridBtn = wrapper.find('[data-test="view-grid-btn"]');
      const tableBtn = wrapper.find('[data-test="view-table-btn"]');

      expect(gridBtn.exists()).toBe(true);
      expect(tableBtn.exists()).toBe(true);
    });

    it('switches from grid to table view when table button is clicked', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'grid' });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      expect(wrapper.find('.grid').exists()).toBe(true);

      const tableBtn = wrapper.find('[data-test="view-table-btn"]');

      await tableBtn.trigger('click');
      await wrapper.vm.$nextTick();

      expect(wrapper.find('.grid').exists()).toBe(false);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(true);
    });

    it('switches from table to grid view when grid button is clicked', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'table' });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(true);

      const gridBtn = wrapper.find('[data-test="view-grid-btn"]');

      await gridBtn.trigger('click');
      await wrapper.vm.$nextTick();

      expect(wrapper.find('.grid').exists()).toBe(true);
      expect(wrapper.find('[data-test="pokemon-table"]').exists()).toBe(false);
    });

    it('passes correct props to PokemonTable', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'table' });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      const table = wrapper.findComponent({ name: 'PokemonTable' });

      expect(table.exists()).toBe(true);
      expect(table.props('isCaught')).toBe(true);
      expect(table.props('showCheckboxes')).toBe(true);
      expect(table.props('showCaughtAt')).toBe(true);
      expect(table.props('showNotes')).toBe(true);
    });

    it('handles release event from table view', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'table' });
      vi.spyOn(store, 'uncatchPokemon');

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      const table = wrapper.findComponent({ name: 'PokemonTable' });

      await table.vm.$emit('release', 'bulbasaur');
      await wrapper.vm.$nextTick();

      expect(store.uncatchPokemon).toHaveBeenCalledWith('bulbasaur');
      expect(mockShowInfo).toHaveBeenCalledWith('bulbasaur released');
    });

    it('handles update-notes event from table view', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught, viewMode: 'table' });
      vi.spyOn(store, 'updateNotes');

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      const table = wrapper.findComponent({ name: 'PokemonTable' });

      await table.vm.$emit('update-notes', 'bulbasaur', 'New note');
      await wrapper.vm.$nextTick();

      expect(store.updateNotes).toHaveBeenCalledWith('bulbasaur', 'New note');
    });
  });

  describe('Select All Button', () => {
    it('should select all Pokémon when clicking Select All button', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();
      await wrapper.vm.$nextTick();

      const selectAllBtn = wrapper.find('[data-test="select-all"]');

      expect(selectAllBtn.exists()).toBe(true);
      expect(selectAllBtn.text()).toBe('Select All');

      await selectAllBtn.trigger('click');
      await wrapper.vm.$nextTick();

      const checkboxes = wrapper.findAll('input.select-checkbox');

      expect(checkboxes.length).toBe(exampleCaughtPokemon.length);
      checkboxes.forEach(checkbox => {
        expect(checkbox.element.checked).toBe(true);
      });

      expect(selectAllBtn.text()).toBe('Deselect All');
    });

    it('should deselect all Pokémon when clicking Deselect All button', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();
      await wrapper.vm.$nextTick();

      const selectAllBtn = wrapper.find('[data-test="select-all"]');
      const checkboxes = wrapper.findAll('input.select-checkbox');

      await selectAllBtn.trigger('click');
      await wrapper.vm.$nextTick();

      expect(selectAllBtn.text()).toBe('Deselect All');

      await selectAllBtn.trigger('click');
      await wrapper.vm.$nextTick();

      checkboxes.forEach(checkbox => {
        expect(checkbox.element.checked).toBe(false);
      });

      expect(selectAllBtn.text()).toBe('Select All');
    });

    it('should disable Select All button when no Pokémon are caught', async () => {
      const freshStorageMock = setupLocalStorageMock();
      vi.stubGlobal('localStorage', freshStorageMock);

      const pinia = createPinia();
      setActivePinia(pinia);

      const store = usePokedexStore();
      store.$state.caughtPokemon = {};
      localStorage.clear();

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();

      const selectAllBtn = wrapper.find('[data-test="select-all"]');

      expect(selectAllBtn.exists()).toBe(true);
      expect(selectAllBtn.attributes('disabled')).toBeDefined();
    });

    it('should update selection count correctly', async () => {
      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();
      await wrapper.vm.$nextTick();

      const selectAllBtn = wrapper.find('[data-test="select-all"]');
      const bulkReleaseBtn = wrapper.find('[data-test="bulk-release"]');

      expect(bulkReleaseBtn.attributes('disabled')).toBeDefined();

      await selectAllBtn.trigger('click');
      await wrapper.vm.$nextTick();

      expect(bulkReleaseBtn.attributes('disabled')).toBeUndefined();
    });

    it('should work with filtered results', async () => {
      vi.useFakeTimers();

      const pinia = createPinia();

      setActivePinia(pinia);

      const store = usePokedexStore();
      const newCaught = {};

      exampleCaughtPokemon.forEach(pokemon => (newCaught[pokemon.name] = { ...pokemon }));
      store.$patch({ caughtPokemon: newCaught });

      const wrapper = mount(MyPokedex, { global: { plugins: [pinia] } });

      await wrapper.vm.$nextTick();
      await wrapper.vm.$nextTick();

      const nameInput = wrapper.find('[data-test="search-input"]');

      await nameInput.setValue('bulb');
      vi.advanceTimersByTime(300);
      await wrapper.vm.$nextTick();

      const selectAllBtn = wrapper.find('[data-test="select-all"]');

      await selectAllBtn.trigger('click');
      await wrapper.vm.$nextTick();

      const checkboxes = wrapper.findAll('input.select-checkbox');

      expect(checkboxes.length).toBe(1);
      expect(checkboxes[0].element.checked).toBe(true);

      vi.useRealTimers();
    });
  });
});
