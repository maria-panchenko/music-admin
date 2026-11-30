<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const login = ref('admin')
const password = ref('admin123')
const error = ref('')
const loading = ref(false)
const router = useRouter()

const handleLogin = async () => {
  error.value = ''
  loading.value = true
  try {
    const response = await api.post('/login', {
      login: login.value,
      password: password.value
    })
    localStorage.setItem('admin_token', response.data.token)
    localStorage.setItem('user_role', response.data.role)
    localStorage.setItem('user_name', response.data.name || login.value)

    // Админ и редактор идут в панель управления
    if (response.data.role === 'admin' || response.data.role === 'editor') {
      router.push('/admin/edit-songs')
    } else {
      router.push('/user-songs')
    }
  } catch (err) {
    error.value = 'Неверный логин или пароль'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h2>Музыкальный портал</h2>
        <p>Введите данные для доступа</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div v-if="error" class="error-msg">{{ error }}</div>

        <div class="form-group">
          <label>Логин</label>
          <input v-model="login" type="text" required placeholder="admin" />
        </div>

        <div class="form-group">
          <label>Пароль</label>
          <input v-model="password" type="password" required placeholder="••••••••" />
        </div>

        <button type="submit" :disabled="loading" class="btn-primary">
          {{ loading ? 'Загрузка...' : 'Войти в систему' }}
        </button>
        <p class="bottom-link">
          Нет аккаунта?
          <RouterLink to="/register">Зарегистрироваться</RouterLink>
        </p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
}

.bottom-link {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #6b7280;
}

.bottom-link a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
}

.bottom-link a:hover {
  text-decoration: underline;
}

.login-card {
  background: white;
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.icon {
  font-size: 40px;
  margin-bottom: 10px;
}

.login-header h2 {
  margin: 0 0 8px 0;
  color: #111827;
  font-size: 24px;
}

.login-header p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  font-size: 14px;
  color: #374151;
}

.form-group input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 15px;
  transition: border-color 0.2s;
  outline: none;
}

.form-group input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.btn-primary {
  width: 100%;
  padding: 14px;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary:hover {
  background: #2563eb;
}

.btn-primary:disabled {
  background: #93c5fd;
  cursor: not-allowed;
}

.error-msg {
  background: #fef2f2;
  color: #dc2626;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
  text-align: center;
}
</style>