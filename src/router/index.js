import { createRouter, createWebHistory } from 'vue-router';
import AllPokemon from '@/views/AllPokemon.vue';
import MyPokedex from '@/views/MyPokedex.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'all-pokemon',
      component: AllPokemon,
      meta: { title: 'All Pokémon' }
    },
    {
      path: '/my-pokedex',
      name: 'my-pokedex',
      component: MyPokedex,
      meta: { title: 'My Pokédex' }
    }
  ]
});

// Update page title
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'Pokédex Tracker';
  next();
});

export default router;
