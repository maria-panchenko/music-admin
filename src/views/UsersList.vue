<script setup>
import { onMounted, ref } from 'vue'
import api from '../services/api'
import { getAvatar } from '../utils/avatar'

const users = ref([])
const loading = ref(false)
const error = ref('')

const roles = ['admin', 'editor', 'user']

const fetchUsers = async () => {
    loading.value = true
    try {
        const response = await api.get('/users')
        users.value = response.data
    } catch (err) {
        error.value = 'Ошибка загрузки пользователей'
    } finally {
        loading.value = false
    }
}

const changeRole = async (user, newRole) => {
    if (newRole === user.role) return
    try {
        await api.put(`/users/${user.id}/role`, { role: newRole })
        user.role = newRole
    } catch (err) {
        alert(err.response?.data?.error || 'Ошибка смены роли')
        fetchUsers() // откат изменений
    }
}

const toggleBlock = async (user) => {
    try {
        const response = await api.put(`/users/${user.id}/block`)
        user.isBlocked = response.data.isBlocked
    } catch (err) {
        alert(err.response?.data?.error || 'Ошибка блокировки')
    }
}

const deleteUser = async (user) => {
    if (!confirm(`Вы уверены, что хотите удалить пользователя ${user.login}?`)) return
    try {
        await api.delete(`/users/${user.id}`)
        users.value = users.value.filter(u => u.id !== user.id)
    } catch (err) {
        alert(err.response?.data?.error || 'Ошибка удаления')
    }
}

onMounted(() => {
    fetchUsers()
})
</script>

<template>
    <div class="users-page">
        <div class="page-header">
            <h2>Управление пользователями</h2>
        </div>

        <div v-if="loading" class="status-msg">Загрузка...</div>
        <div v-else-if="error" class="status-msg error">{{ error }}</div>

        <div v-else class="table-container">
            <table class="users-table">
                <thead>
                    <tr>
                        <th>Аватар</th>
                        <th>ID</th>
                        <th>Логин</th>
                        <th>Имя</th>
                        <th>Роль</th>
                        <th>Статус</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="user in users" :key="user.id" :class="{ 'blocked-row': user.isBlocked }">
                        <td>
                            <div class="avatar-circle-sm"
                                :style="{ backgroundColor: getAvatar(user.name || user.login).color }">
                                {{ getAvatar(user.name || user.login).letter }}
                            </div>
                        </td>
                        <td>{{ user.id }}</td>
                        <td><strong>{{ user.login }}</strong></td>
                        <td>{{ user.name || '—' }}</td>
                        <td>
                            <select :value="user.role" @change="changeRole(user, $event.target.value)"
                                :disabled="user.login === 'admin'" class="role-select">
                                <option v-for="role in roles" :key="role" :value="role">{{ role }}</option>
                            </select>
                        </td>
                        <td>
                            <span :class="['status-badge', user.isBlocked ? 'blocked' : 'active']">
                                {{ user.isBlocked ? 'Заблокирован' : 'Активен' }}
                            </span>
                        </td>
                        <td class="actions">
                            <button @click="toggleBlock(user)" class="btn-block" :disabled="user.login === 'admin'">
                                {{ user.isBlocked ? 'Разблокировать' : 'Заблокировать' }}
                            </button>
                            <button @click="deleteUser(user)" class="btn-delete" :disabled="user.login === 'admin'">
                                Удалить
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<style scoped>
.users-page {
    max-width: 1200px;
    margin: 0 auto;
}

.page-header {
    margin-bottom: 24px;
}

.avatar-circle-sm {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: 700;
    font-size: 14px;
    user-select: none;
    box-shadow: inset 0 -2px 4px rgba(0, 0, 0, 0.15);
}

.table-container {
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    overflow: hidden;
}

.users-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
}

.users-table th,
.users-table td {
    padding: 16px 20px;
    border-bottom: 1px solid #e5e7eb;
}

.users-table th {
    background: #f9fafb;
    font-weight: 600;
    color: #374151;
    font-size: 14px;
}

.users-table tr:last-child td {
    border-bottom: none;
}

.blocked-row {
    background-color: #fef2f2;
}

.role-select {
    padding: 6px 10px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-family: inherit;
    font-size: 14px;
    cursor: pointer;
}

.status-badge {
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
}

.status-badge.active {
    background: #dcfce7;
    color: #166534;
}

.status-badge.blocked {
    background: #fee2e2;
    color: #991b1b;
}

.actions {
    display: flex;
    gap: 8px;
}

.btn-block,
.btn-delete {
    padding: 8px 12px;
    border: none;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s;
}

.btn-block {
    background: #fef3c7;
    color: #92400e;
}

.btn-delete {
    background: #fee2e2;
    color: #991b1b;
}

.btn-block:hover,
.btn-delete:hover {
    opacity: 0.8;
}

.btn-block:disabled,
.btn-delete:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.status-msg {
    text-align: center;
    padding: 40px;
    color: #6b7280;
}
</style>