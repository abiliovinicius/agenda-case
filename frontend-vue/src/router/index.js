import { createRouter, createWebHistory } from 'vue-router'
import ContactView from '../views/ContactView.vue'
import LoginView from '../views/Login.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: ContactView,
    meta: { requiresAuth: true }, // rota protegida
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 🛡️ Verificação global de autenticação
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')

  if (to.meta.requiresAuth && !token) {
    next('/login') // não autenticado → vai pro login
  } else if (to.path === '/login' && token) {
    next('/') // se já estiver logado → volta pra home
  } else {
    next() // segue normalmente
  }
})

export default router
