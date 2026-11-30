import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../services/api'

export const useCommentsStore = defineStore('comments', () => {
  const comments = ref({}) 
  const loading = ref(false)

  async function fetchComments(songId) {
    loading.value = true
    try {
      const response = await api.get(`/songs/${songId}/comments`)
      comments.value[songId] = response.data
    } catch (err) {
      console.error('Ошибка загрузки комментариев', err)
    } finally {
      loading.value = false
    }
  }

  async function addComment(songId, text) {
    try {
      const response = await api.post(`/songs/${songId}/comments`, { text })
      if (!comments.value[songId]) comments.value[songId] = []
      comments.value[songId].push(response.data)
    } catch (err) {
      console.error('Ошибка добавления комментария', err)
    }
  }

  return { comments, loading, fetchComments, addComment }
})