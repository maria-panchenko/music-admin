<script setup>
import { onMounted, ref } from 'vue'
import {
    Chart as ChartJS,
    ArcElement,
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
    Title,
} from 'chart.js'
import { Pie, Bar } from 'vue-chartjs'
import api from '../services/api'

// Регистрируем компоненты Chart.js
ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, Title)

const loading = ref(true)
const error = ref('')

const totalSongs = ref(0)
const totalUsers = ref(0)
const totalComments = ref(0)

const genreChartData = ref(null)
const roleChartData = ref(null)

const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { position: 'bottom' },
    },
}

const PALETTE = [
    '#3b82f6', '#22c55e', '#f59e0b', '#ef4444',
    '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16',
]

const ROLE_LABELS = {
    admin: 'Администраторы',
    editor: 'Редакторы',
    user: 'Пользователи',
}

const fetchStats = async () => {
    loading.value = true
    error.value = ''
    try {
        const { data } = await api.get('/stats')

        totalSongs.value = data.totalSongs
        totalUsers.value = data.totalUsers
        totalComments.value = data.totalComments

        // Пирог: песни по жанрам
        genreChartData.value = {
            labels: data.genres.map(g => g.name),
            datasets: [{
                label: 'Песен',
                data: data.genres.map(g => g.count),
                backgroundColor: data.genres.map((_, i) => PALETTE[i % PALETTE.length]),
                borderWidth: 1,
            }],
        }

        // Бар: пользователи по ролям
        roleChartData.value = {
            labels: data.roles.map(r => ROLE_LABELS[r.name] || r.name),
            datasets: [{
                label: 'Пользователей',
                data: data.roles.map(r => r.count),
                backgroundColor: ['#ef4444', '#22c55e', '#3b82f6'],
                borderRadius: 8,
            }],
        }
    } catch (err) {
        console.error(err)
        error.value = err.response?.data?.error || 'Ошибка загрузки статистики'
    } finally {
        loading.value = false
    }
}

onMounted(fetchStats)
</script>

<template>
    <div class="dashboard-page">
        <header class="page-header">
            <h2>Аналитика</h2>
            <p class="subtitle">Сводка по порталу и графики</p>
        </header>

        <div v-if="loading" class="status-msg">Загрузка...</div>
        <div v-else-if="error" class="status-msg error">{{ error }}</div>

        <template v-else>
            <!-- Карточки-цифры -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon songs">🎵</div>
                    <div>
                        <div class="stat-value">{{ totalSongs }}</div>
                        <div class="stat-label">Песен</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon users">👥</div>
                    <div>
                        <div class="stat-value">{{ totalUsers }}</div>
                        <div class="stat-label">Пользователей</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon comments">💬</div>
                    <div>
                        <div class="stat-value">{{ totalComments }}</div>
                        <div class="stat-label">Комментариев</div>
                    </div>
                </div>
            </div>

            <!-- Графики -->
            <div class="charts-grid">
                <div class="chart-card">
                    <h3>Песни по жанрам</h3>
                    <div class="chart-wrapper">
                        <Pie v-if="genreChartData" :data="genreChartData" :options="chartOptions" />
                        <p v-else class="empty">Нет данных</p>
                    </div>
                </div>

                <div class="chart-card">
                    <h3>Пользователи по ролям</h3>
                    <div class="chart-wrapper">
                        <Bar v-if="roleChartData" :data="roleChartData" :options="chartOptions" />
                        <p v-else class="empty">Нет данных</p>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>

<style scoped>
.dashboard-page {
    max-width: 1200px;
    margin: 0 auto;
}

.page-header {
    margin-bottom: 24px;
}

.page-header h2 {
    margin: 0 0 4px 0;
    color: #111827;
}

.subtitle {
    margin: 0;
    color: #6b7280;
    font-size: 14px;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}

.stat-card {
    background: white;
    padding: 24px;
    border-radius: 16px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    display: flex;
    align-items: center;
    gap: 16px;
}

.stat-icon {
    font-size: 32px;
    width: 56px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 12px;
}

.stat-icon.songs {
    background: #eff6ff;
}

.stat-icon.users {
    background: #f0fdf4;
}

.stat-icon.comments {
    background: #fef3c7;
}

.stat-value {
    font-size: 28px;
    font-weight: 700;
    color: #111827;
    line-height: 1;
}

.stat-label {
    color: #6b7280;
    font-size: 14px;
    margin-top: 4px;
}

.charts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
}

.chart-card {
    background: white;
    padding: 20px;
    border-radius: 16px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.chart-card h3 {
    margin: 0 0 16px 0;
    font-size: 16px;
    color: #111827;
}

.chart-wrapper {
    height: 300px;
    position: relative;
}

.empty {
    color: #9ca3af;
    text-align: center;
    padding-top: 60px;
}

.status-msg {
    padding: 40px;
    text-align: center;
    color: #6b7280;
}

.status-msg.error {
    color: #dc2626;
}
</style>