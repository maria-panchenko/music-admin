<script setup>
import { onMounted, ref } from 'vue'
import { useSongsStore } from '../stores/songs'
import { useCommentsStore } from '../stores/comments'

const songsStore = useSongsStore()
const commentsStore = useCommentsStore()
const userRole = localStorage.getItem('user_role')

const isModalOpen = ref(false)
const isEditing = ref(false)
const isCommentsModalOpen = ref(false)
const currentSongForComments = ref(null)
const newAdminComment = ref('')

const form = ref({
  id: null,
  title: '',
  artist: '',
  genre: '',
  lyrics: ''
})

onMounted(() => {
  songsStore.fetchSongs()
})

const openCreateModal = () => {
  form.value = { id: null, title: '', artist: '', genre: '', lyrics: '' }
  isEditing.value = false
  isModalOpen.value = true
}

const openEditModal = (song) => {
  form.value = { ...song }
  isEditing.value = true
  isModalOpen.value = true
}

const handleSave = async () => {
  if (isEditing.value) {
    await songsStore.updateSong(form.value.id, form.value)
  } else {
    const { id, ...songData } = form.value
    await songsStore.createSong(songData)
  }
  isModalOpen.value = false
}

const handleDelete = async (id) => {
  if (confirm('Вы уверены, что хотите удалить эту песню?')) {
    await songsStore.deleteSong(id)
  }
}

// --- ФУНКЦИИ ДЛЯ КОММЕНТАРИЕВ ---
const openComments = async (song) => {
  currentSongForComments.value = song
  newAdminComment.value = ''
  await commentsStore.fetchComments(song.id)
  isCommentsModalOpen.value = true
}

const submitAdminComment = async () => {
  if (!newAdminComment.value.trim()) return
  await commentsStore.addComment(currentSongForComments.value.id, newAdminComment.value)
  newAdminComment.value = ''
}
</script>

<template>
  <div class="songs-page">
    <header class="page-header">
      <div class="page-actions">
        <button v-if="userRole === 'admin'" @click="openCreateModal" class="btn-add">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Добавить песню
        </button>
      </div>
    </header>

    <div v-if="songsStore.loading" class="status-msg">Загрузка...</div>
    <div v-else-if="songsStore.error" class="status-msg error">{{ songsStore.error }}</div>

    <div v-else class="songs-grid">
      <div v-for="song in songsStore.songs" :key="song.id" class="song-card">
        <div class="song-header">
          <h3 class="song-title">{{ song.title }}</h3>
          <span class="song-genre">{{ song.genre }}</span>
        </div>
        <p class="song-artist">Исполнитель: <strong>{{ song.artist }}</strong></p>

        <div class="song-lyrics-box">
          <p class="lyrics-text">{{ song.lyrics }}</p>
        </div>

        <div class="card-actions">
          <button @click="openComments(song)" class="btn-comments">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            Комментарии
          </button>

          <button @click="openEditModal(song)" class="btn-edit">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
            Ред.
          </button>

          <!-- Кнопку "Удалить" видит только админ -->
          <button v-if="userRole === 'admin'" @click="handleDelete(song.id)" class="btn-delete">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
            Удалить
          </button>
        </div>
      </div>
    </div>

    <div v-if="isModalOpen" class="modal-overlay" @click.self="isModalOpen = false">
      <div class="modal-content">
        <h2>{{ isEditing ? 'Редактировать песню' : 'Новая песня' }}</h2>

        <div class="form-group">
          <label>Название</label>
          <input v-model="form.title" type="text" placeholder="Введите название" />
        </div>
        <div class="form-group">
          <label>Исполнитель</label>
          <input v-model="form.artist" type="text" placeholder="Введите исполнителя" />
        </div>
        <div class="form-group">
          <label>Жанр</label>
          <input v-model="form.genre" type="text" placeholder="Например: Рок" />
        </div>
        <div class="form-group">
          <label>Текст песни</label>
          <textarea v-model="form.lyrics" rows="6" placeholder="Введите текст..."></textarea>
        </div>

        <div class="modal-actions">
          <button @click="isModalOpen = false" class="btn-cancel">Отмена</button>
          <button @click="handleSave" class="btn-save">Сохранить</button>
        </div>
      </div>
    </div>

    <div v-if="isCommentsModalOpen" class="modal-overlay" @click.self="isCommentsModalOpen = false">
      <div class="modal-content">
        <h2>Комментарии к песне</h2>
        <p class="comment-song-title">"{{ currentSongForComments?.title }}"</p>

        <div class="comments-list">

          <div
            v-if="!commentsStore.comments[currentSongForComments.id] || commentsStore.comments[currentSongForComments.id].length === 0"
            class="no-comments">
            Пока нет комментариев.
          </div>

          <div v-else v-for="comment in commentsStore.comments[currentSongForComments.id]" :key="comment.id"
            class="comment-item" :class="{
              'admin-comment-item': comment.author === 'admin',
              'editor-comment-item': comment.author === 'editor'
            }">
            <div class="comment-header">
              <strong>
                {{ comment.author === 'admin' ? 'Вы (Администратор)' :
                  comment.author === 'editor' ? 'Редактор' : comment.author }}
              </strong>
              <span class="comment-date">{{ comment.date }}</span>
            </div>
            <p class="comment-text">{{ comment.text }}</p>
          </div>
        </div>

        <div class="add-comment-box">
          <textarea v-model="newAdminComment" rows="3" placeholder="Напишите ответ..."></textarea>
          <button @click="submitAdminComment" class="btn-save">Отправить</button>
        </div>

        <div class="modal-actions">
          <button @click="isCommentsModalOpen = false" class="btn-cancel">Закрыть</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.songs-page {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding-top: 20px;
  font-family: 'Roboto', cursive !important;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

h1 {
  font-size: 28px;
  margin: 0;
  color: #111827;
}

.subtitle {
  color: #6b7280;
  margin: 5px 0 0 0;
}

.btn-add {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-add:hover {
  background: #2563eb;
}

.status-msg {
  padding: 20px;
  text-align: center;
}

.status-msg.error {
  color: #dc2626;
}

.songs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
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

.card-actions {
  display: flex;
  gap: 8px;
  margin-top: auto;
}

.btn-comments,
.btn-edit,
.btn-delete {
  flex: 1;
  padding: 8px 4px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-family: inherit;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: background 0.2s;
}

.btn-comments {
  background: #dbeafe;
  color: #1e40af;
}

.btn-comments:hover {
  background: #bfdbfe;
}

.btn-edit {
  background: #fef3c7;
  color: #92400e;
}

.btn-edit:hover {
  background: #fde68a;
}

.btn-delete {
  background: #fee2e2;
  color: #991b1b;
}

.btn-delete:hover {
  background: #fecaca;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 30px;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-content h2 {
  margin-top: 0;
  color: #111827;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 5px;
  font-size: 14px;
  color: #374151;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-family: 'Roboto', cursive !important;
  font-size: 14px;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.comment-song-title {
  color: #4b5563;
  font-style: italic;
  margin-top: -10px;
  margin-bottom: 20px;
}

.comments-list {
  max-height: 250px;
  overflow-y: auto;
  margin-bottom: 20px;
  padding-right: 5px;
}

.comment-item {
  background: #f9fafb;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 10px;
  border-left: 3px solid #cbd5e1;
}

.admin-comment-item {
  background: #eff6ff !important;
  border-left: 3px solid #3b82f6;
}

.admin-comment-item strong {
  color: #1d4ed8;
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

.add-comment-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 15px;
}

.add-comment-box textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-family: 'Roboto', cursive !important;
  font-size: 14px;
  resize: vertical;
  box-sizing: border-box;
}

.add-comment-box textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn-cancel {
  background: #f3f4f6;
  color: #374151;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-family: inherit;
  font-weight: 600;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-save {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-family: inherit;
  font-weight: 600;
}

.btn-save:hover {
  background: #2563eb;
}

.page-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.editor-comment-item {
  background: #f0fdf4 !important;
  border-left: 3px solid #22c55e;
}

.editor-comment-item strong {
  color: #15803d;
}
</style>