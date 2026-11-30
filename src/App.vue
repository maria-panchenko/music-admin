<script setup>
import { RouterLink, RouterView, useRouter, useRoute } from 'vue-router'
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import logoImg from './assets/logo3.png'
import api from './services/api'
import { getAvatar } from './utils/avatar'


const router = useRouter()
const route = useRoute()

// единственный источник правды для роли
const userRole = ref(localStorage.getItem('user_role'))
const userName = ref(localStorage.getItem('user_name'))
const avatar = computed(() => getAvatar(userName.value || 'Пользователь'))

// Обновляем userRole при смене маршрута (на случай, если localStorage изменили вручную)
watch(() => route.path, () => {
  userRole.value = localStorage.getItem('user_role')
  userName.value = localStorage.getItem('user_name')
})

// Синхронизация роли с сервером (polling)
let roleSyncTimer = null

const syncRole = async () => {
  const token = localStorage.getItem('admin_token')
  if (!token) return

  try {
    const { data } = await api.get('/me') // { id, login, name, role }

    // 👇 Синхронизируем роль
    if (data.role !== userRole.value) {
      console.log('🔄 Роль изменилась:', userRole.value, '→', data.role)
      localStorage.setItem('user_role', data.role)
      userRole.value = data.role

      if (data.role === 'user' && route.path.startsWith('/admin')) {
        router.push('/user-songs')
      }
      if ((data.role === 'admin' || data.role === 'editor') && route.path === '/login') {
        router.push('/admin/edit-songs')
      }
    }

    // 👇 Синхронизируем имя (если админ поменял имя через API — подтянется)
    if (data.name && data.name !== userName.value) {
      localStorage.setItem('user_name', data.name)
      userName.value = data.name
    }
  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('user_role')
      localStorage.removeItem('user_name') // 👈 чистим имя
      userRole.value = null
      userName.value = null
      router.push('/login')
    }
  }
}

onMounted(() => {
  syncRole()
  roleSyncTimer = setInterval(syncRole, 30000) // каждые 30 сек
})

onUnmounted(() => {
  if (roleSyncTimer) clearInterval(roleSyncTimer)
})

const logout = () => {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('user_role')
  localStorage.removeItem('user_name')
  userRole.value = null
  userName.value = null
  router.push('/login')
}

const pageTitle = computed(() => {
  if (route.path.includes('/admin/dashboard')) return 'Аналитика'
  if (route.path.includes('/admin/edit-songs')) return 'Управление песнями'
  if (route.path.includes('/admin/users')) return 'Пользователи'
  if (route.path.includes('/user-songs')) return 'Музыкальный портал'
  return ''
})

const pageSubtitle = computed(() => {
  if (route.path.includes('/admin/edit-songs')) return 'Всего в базе: '
  return ''
})
</script>

<template>
  <div class="app-layout">
    <!-- Боковое меню -->
    <aside class="sidebar">
      <div class="logo">
        <img :src="logoImg" alt="Логотип" class="logo-img" />
        <span class="logo-text">Аудиотекст</span>
      </div>
      <nav class="nav-menu">
        <!-- МЕНЮ ДЛЯ АДМИНА -->
        <template v-if="userRole === 'admin'">
          <RouterLink to="/admin/dashboard" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
            Аналитика
          </RouterLink>
          <RouterLink to="/admin/edit-songs" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
            Редактирование
          </RouterLink>
          <RouterLink to="/user-songs" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 18V5l12-2v13"></path>
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="18" cy="16" r="3"></circle>
            </svg>
            Глазами пользователя
          </RouterLink>
          <RouterLink to="/admin/users" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            Пользователи
          </RouterLink>
        </template>

        <!-- МЕНЮ ДЛЯ РЕДАКТОРА -->
        <template v-else-if="userRole === 'editor'">
          <RouterLink to="/admin/edit-songs" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
            Редактирование
          </RouterLink>
          <RouterLink to="/user-songs" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 18V5l12-2v13"></path>
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="18" cy="16" r="3"></circle>
            </svg>
            Глазами пользователя
          </RouterLink>
        </template>


        <!-- МЕНЮ ДЛЯ ПОЛЬЗОВАТЕЛЯ -->
        <template v-else>
          <RouterLink to="/user-songs" class="nav-link">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 18V5l12-2v13"></path>
              <circle cx="6" cy="18" r="3"></circle>
              <circle cx="18" cy="16" r="3"></circle>
            </svg>
            Песни
          </RouterLink>
        </template>
      </nav>
    </aside>

    <div class="main-wrapper">
      <header class="top-header">
        <div class="header-left">
          <h2 class="header-title">{{ pageTitle }}</h2>
        </div>

        <div class="header-right">
          <details class="user-dropdown">
            <summary class="user-summary">
              <div class="avatar-circle" :style="{ backgroundColor: avatar.color }">
                {{ avatar.letter }}
              </div>
              <span class="user-name">
                {{ userName || 'Пользователь' }}
                <span class="user-role">
                  ({{ userRole === 'admin' ? 'Администратор' : userRole === 'editor' ? 'Редактор' : 'Пользователь' }})
                </span>
              </span>
              <span class="arrow">▼</span>
            </summary>

            <div class="dropdown-menu">
              <button @click="logout" class="dropdown-item">Выйти</button>
            </div>
          </details>
        </div>
      </header>
      <main class="main-content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  font-family: 'Roboto', sans-serif;
  background-color: #f3f4f6;
  color: #111827;
}

#app {
  width: 100%;
  height: 100%;
}

.app-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
}

/* Боковая панель */
.sidebar {
  width: 260px;
  background-color: #111827;
  color: white;
  padding: 24px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 40px;
  color: #e5e7eb;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.nav-link {
  display: block;
  padding: 12px 16px;
  color: #9ca3af;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.nav-link:hover {
  background-color: #1f2937;
  color: white;
}

.nav-link.router-link-active {
  background-color: #3b82f6;
  color: white;
}

/* Правая часть */
.main-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

/* Верхняя панель */
.top-header {
  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  padding: 15px 30px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-dropdown {
  position: relative;
}

.user-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  list-style: none;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background 0.2s;
}

.user-summary::-webkit-details-marker {
  display: none;
}

.user-summary:hover {
  background-color: #f3f4f6;
}

.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 16px;
  user-select: none;
  flex-shrink: 0;
  /* Тень для объёма — опционально */
  box-shadow: inset 0 -2px 4px rgba(0, 0, 0, 0.15);
}

.user-name {
  font-weight: 500;
  color: #111827;
  font-size: 14px;
}

.arrow {
  font-size: 10px;
  color: #6b7280;
  margin-left: 4px;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 150px;
  padding: 6px;
  z-index: 100;
}

.dropdown-item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
  font-size: 14px;
  color: #dc2626;
  font-weight: 500;
}

.dropdown-item:hover {
  background: #fee2e2;
}

.main-content {
  flex: 1;
  background-color: #f3f4f6;
  padding: 30px;
  overflow-y: auto;
}

/* Верхняя панель */
.top-header {
  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  padding: 15px 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  padding-left: 8px;
}

.logo-img {
  height: 45px;
  width: auto;
  object-fit: contain;
}

.logo-text {
  font-size: 25px;
  font-weight: 700;
  color: #e5e7eb;
  white-space: nowrap;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #9ca3af;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.user-role {
  font-weight: 400;
  color: #6b7280;
  font-size: 13px;
}
</style>