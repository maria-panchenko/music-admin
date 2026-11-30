<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'

const name = ref('')
const login = ref('')
const password = ref('')
const password2 = ref('')
const error = ref('')
const loading = ref(false)
const router = useRouter()

const handleRegister = async () => {
    error.value = ''

    if (!name.value.trim() || !login.value.trim() || !password.value) {
        error.value = 'Заполните все поля'
        return
    }
    if (password.value.length < 6) {
        error.value = 'Пароль должен быть не короче 6 символов'
        return
    }
    if (password.value !== password2.value) {
        error.value = 'Пароли не совпадают'
        return
    }

    loading.value = true
    try {
        const response = await api.post('/register', {
            name: name.value,
            login: login.value,
            password: password.value,
        })

        localStorage.setItem('admin_token', response.data.token)
        localStorage.setItem('user_role', response.data.role)
        localStorage.setItem('user_name', response.data.name || login.value)

        router.push('/user-songs')
    } catch (err) {
        error.value = err.response?.data?.error || 'Ошибка регистрации'
    } finally {
        loading.value = false
    }
}
</script>

<template>
    <div class="login-container">
        <div class="login-card">
            <div class="login-header">
                <h2>Регистрация</h2>
                <p>Создайте аккаунт на музыкальном портале</p>
            </div>

            <form @submit.prevent="handleRegister" class="login-form">
                <div v-if="error" class="error-msg">{{ error }}</div>

                <div class="form-group">
                    <label>Имя</label>
                    <input v-model="name" type="text" required placeholder="Как вас зовут?" />
                </div>

                <div class="form-group">
                    <label>Логин</label>
                    <input v-model="login" type="text" required placeholder="Минимум 3 символа" />
                </div>

                <div class="form-group">
                    <label>Пароль</label>
                    <input v-model="password" type="password" required placeholder="Минимум 6 символов" />
                </div>

                <div class="form-group">
                    <label>Повторите пароль</label>
                    <input v-model="password2" type="password" required placeholder="Ещё раз" />
                </div>

                <button type="submit" :disabled="loading" class="btn-primary">
                    {{ loading ? 'Регистрация...' : 'Зарегистрироваться' }}
                </button>

                <p class="bottom-link">
                    Уже есть аккаунт?
                    <RouterLink to="/login">Войти</RouterLink>
                </p>
            </form>
        </div>
    </div>
</template>

<style scoped>
/* Копируем стили из LoginView.vue — они идентичны */
.login-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80vh;
}

.login-card {
    background: white;
    padding: 40px;
    border-radius: 16px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 400px;
}

.login-header {
    text-align: center;
    margin-bottom: 30px;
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
    box-sizing: border-box;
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
</style>