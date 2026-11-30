import { createRouter, createWebHistory } from 'vue-router'
import AdminEditSongs from '@/views/AdminEditSongs.vue'
import UserSongsList from '@/views/UserSongsList.vue'
import LoginView from '@/views/LoginView.vue'
import UsersList from '@/views/UsersList.vue'
import Dashboard from '@/views/Dashboard.vue'
import RegisterView from '@/views/RegisterView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/register', name: 'register', component: RegisterView },

    // Страница "Редактирование" для админа
    {
      path: '/admin/edit-songs',
      name: 'admin-edit-songs',
      component: AdminEditSongs,
      meta: { requiresAuth: true, role: 'admin' },
    },

    // Страница "Глазами пользователя" (доступна и юзеру, и админу)
    {
      path: '/user-songs',
      name: 'user-songs',
      component: UserSongsList,
      meta: { requiresAuth: true, role: 'user' },
    },
    {
      path: '/admin/users',
      name: 'admin-users',
      component: UsersList,
      meta: { requiresAuth: true, role: 'admin' }, // Доступ только админу
    },
    {
      path: '/admin/dashboard',
      name: 'admin-dashboard',
      component: Dashboard,
      meta: { requiresAuth: true, role: 'admin' }, // 👈 только админ
    },
  ],
})

router.beforeEach((to) => {
  const isAuth = localStorage.getItem('admin_token')
  const role = localStorage.getItem('user_role')

  if (to.meta.requiresAuth && !isAuth) {
    return { name: 'login' }
  }

  // Админ и редактор могут зайти на страницу редактирования
  if (to.meta.role === 'admin' && (role === 'admin' || role === 'editor')) {
    return true
  }

  // Пользователь не может зайти на страницу админа
  if (to.meta.role === 'admin' && role !== 'admin' && role !== 'editor') {
    return { name: 'user-songs' }
  }

  // Админ и редактор могут зайти на страницу пользователя
  if (to.meta.role === 'user' && (role === 'admin' || role === 'editor')) {
    return true
  }

  if (to.meta.role && to.meta.role !== role) {
    return role === 'admin' ? { name: 'admin-edit-songs' } : { name: 'user-songs' }
  }
})

export default router
