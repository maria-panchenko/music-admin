import { ref } from 'vue'
import { defineStore } from 'pinia'
import api from '../services/api'

export const useSongsStore = defineStore('songs', () => {
  const songs = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchSongs() {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/songs')
      songs.value = response.data
    } catch (err) {
      error.value = 'Ошибка при загрузке песен'
    } finally {
      loading.value = false
    }
  }

  async function createSong(song) {
    try {
      const response = await api.post('/songs', song)
      songs.value.push(response.data)
    } catch (err) {
      error.value = 'Ошибка при создании'
    }
  }

  async function updateSong(id, song) {
    try {
      const response = await api.put(`/songs/${id}`, song)
      const index = songs.value.findIndex(s => s.id === id)
      if (index !== -1) {
        songs.value[index] = response.data
      }
    } catch (err) {
      error.value = 'Ошибка при обновлении'
    }
  }

  async function deleteSong(id) {
    try {
      await api.delete(`/songs/${id}`)
      songs.value = songs.value.filter(s => s.id !== id)
    } catch (err) {
      error.value = 'Ошибка при удалении'
    }
  }

  return { songs, loading, error, fetchSongs, createSong, updateSong, deleteSong }
})