import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { createRouter, createWebHistory } from 'vue-router';
import { createPinia, setActivePinia } from 'pinia';

import App from '@/App.vue';
import AllPokemon from '@/views/AllPokemon.vue';
import MyPokedex from '@/views/MyPokedex.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'all-pokemon', component: AllPokemon },
    { path: '/my-pokedex', name: 'my-pokedex', component: MyPokedex }
  ]
});

describe('App.vue with Pinia', () => {
  it('renders navigation links and correctly displays routed views', async () => {
    // Create and activate fresh Pinia instance for each test
    const pinia = createPinia();
    setActivePinia(pinia);

    router.push('/');
    await router.isReady();

    const wrapper = mount(App, {
      global: {
        plugins: [router, pinia]
      }
    });

    // Check header links exist
    expect(wrapper.html()).toContain('All Pokémon');
    expect(wrapper.html()).toContain('My Pokédex');

    // Initially shows AllPokemon route content
    expect(wrapper.findComponent(AllPokemon).exists()).toBe(true);
    expect(wrapper.findComponent(MyPokedex).exists()).toBe(false);

    // Navigate to MyPokedex route
    await router.push('/my-pokedex');
    await wrapper.vm.$nextTick();

    expect(wrapper.findComponent(MyPokedex).exists()).toBe(true);
  });
});
