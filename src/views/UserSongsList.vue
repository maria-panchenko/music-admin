<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSongsStore } from '../stores/songs'
import { useCommentsStore } from '../stores/comments'
import SongFilters from '../components/SongFilters.vue'

const songsStore = useSongsStore()
const commentsStore = useCommentsStore()
const router = useRouter()

const filteredSongs = ref([])
const newComments = ref({})
const showComments = ref({})

onMounted(async () => {
  await songsStore.fetchSongs()
  filteredSongs.value = songsStore.songs
})

const handleFilterUpdate = (filtered) => {
  filteredSongs.value = filtered
}

const toggleComments = async (songId) => {
  if (!commentsStore.comments[songId]) {
    await commentsStore.fetchComments(songId)
  }
  showComments.value[songId] = !showComments.value[songId]
}

const submitComment = async (songId) => {
  const text = newComments.value[songId]
  if (!text || !text.trim()) return
  await commentsStore.addComment(songId, text)
  newComments.value[songId] = ''
}
</script>

<template>
  <div class="user-page">
    <!-- Фильтры -->
    <SongFilters :songs="songsStore.songs" @update="handleFilterUpdate" />

    <div v-if="songsStore.loading" class="status-msg">Загрузка...</div>
    <div v-else-if="songsStore.error" class="status-msg error">{{ songsStore.error }}</div>

    <div v-else class="songs-grid">
      <!-- Выводим отфильтрованные песни -->
      <div v-for="song in filteredSongs" :key="song.id" class="song-card">

        <!-- ШАПКА КАРТОЧКИ (название, жанр, исполнитель, текст) -->
        <div class="song-header">
          <h3 class="song-title">{{ song.title }}</h3>
          <span class="song-genre">{{ song.genre }}</span>
        </div>
        <p class="song-artist">Исполнитель: <strong>{{ song.artist }}</strong></p>

        <div class="song-lyrics-box">
          <p class="lyrics-text">{{ song.lyrics }}</p>
        </div>

        <!-- БЛОК КОММЕНТАРИЕВ -->
        <div class="comments-wrapper">
          <button @click="toggleComments(song.id)" class="btn-toggle-comments">
            {{ showComments[song.id] ? 'Скрыть комментарии' : 'Показать комментарии' }}
          </button>

          <div v-if="showComments[song.id]" class="comments-content">
            <!-- Проверка: если комментариев нет -->
            <div v-if="!commentsStore.comments[song.id] || commentsStore.comments[song.id].length === 0"
              class="no-comments">
              Пока нет комментариев. Будьте первым!
            </div>

            <!-- Вывод комментариев (если они есть) -->
            <div v-else>
              <div v-for="comment in commentsStore.comments[song.id]" :key="comment.id" class="comment" :class="{
                'admin-comment': comment.author === 'admin',
                'editor-comment': comment.author === 'editor'
              }">
                <div class="comment-header">
                  <strong>
                    {{ comment.author === 'admin' ? 'Администратор' :
                      comment.author === 'editor' ? 'Редактор' : comment.author }}
                  </strong>
                  <span class="comment-date">{{ comment.date }}</span>
                </div>
                <p class="comment-text">{{ comment.text }}</p>
              </div>
            </div>

            <!-- Поле ввода для нового комментария -->
            <div class="add-comment">
              <input v-model="newComments[song.id]" type="text" placeholder="Напишите комментарий..."
                @keyup.enter="submitComment(song.id)" />
              <button @click="submitComment(song.id)" class="btn-send">Отправить</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.user-page {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding-top: 10px;
  font-family: 'Roboto', sans-serif !important;
}

.songs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.song-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #f3f4f6;
  display: flex;
  flex-direction: column;
}

.song-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
  gap: 10px;
}

.song-title {
  margin: 0;
  font-size: 18px;
  color: #111827;
}

.song-genre {
  background: #eff6ff;
  color: #2563eb;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  white-space: nowrap;
}

.song-artist {
  color: #4b5563;
  margin: 0 0 16px 0;
  font-size: 14px;
}

.song-lyrics-box {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  max-height: 150px;
  overflow-y: auto;
  border-left: 4px solid #3b82f6;
}

.lyrics-text {
  margin: 0;
  font-size: 14px;
  white-space: pre-wrap;
  line-height: 1.6;
}

/* Комментарии */
.comments-wrapper {
  margin-top: auto;
  border-top: 1px solid #eee;
  padding-top: 15px;
}

.btn-toggle-comments {
  width: 100%;
  background: #f3f4f6;
  color: #374151;
  border: none;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-family: inherit;
  transition: background 0.2s;
}

.btn-toggle-comments:hover {
  background: #e5e7eb;
}

.comments-content {
  margin-top: 15px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.no-comments {
  color: #9ca3af;
  font-size: 14px;
  text-align: center;
  padding: 10px;
}

.comment {
  background: #f9fafb;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 10px;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 13px;
}

.comment-date {
  color: #9ca3af;
}

.comment-text {
  margin: 0;
  font-size: 14px;
  color: #374151;
}

/* Выделение ролей */
.admin-comment {
  background: #eff6ff !important;
  border-left: 3px solid #3b82f6;
}

.admin-comment strong {
  color: #1d4ed8;
}

.editor-comment {
  background: #f0fdf4 !important;
  border-left: 3px solid #22c55e;
}

.editor-comment strong {
  color: #15803d;
}

/* Ввод */
.add-comment {
  display: flex;
  gap: 8px;
  margin-top: 15px;
}

.add-comment input {
  flex: 1;
  min-width: 0;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-family: inherit;
  font-size: 14px;
  box-sizing: border-box;
}

.add-comment input:focus {
  outline: none;
  border-color: #3b82f6;
}

.btn-send {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-family: inherit;
}

.btn-send:hover {
  background: #2563eb;
}

/* Прочее */
.status-msg {
  padding: 20px;
  text-align: center;
}

.status-msg.error {
  color: #dc2626;
}
</style>