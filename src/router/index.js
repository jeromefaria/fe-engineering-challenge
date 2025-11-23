import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'all-pokemon',
      // Lazy load route components for better code splitting
      component: () => import('@/views/AllPokemon.vue'),
      meta: { title: 'All Pokémon' }
    },
    {
      path: '/my-pokedex',
      name: 'my-pokedex',
      // Lazy load route components for better code splitting
      component: () => import('@/views/MyPokedex.vue'),
      meta: { title: 'My Pokédex' }
    }
  ]
});

router.beforeEach((to, from, next) => {
  document.title = to.meta.title || 'Pokédex Tracker';
  next();
});

export default router;
