<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  songs: { type: Array, default: () => [] }
})

const emit = defineEmits(['update'])

const searchTitle = ref('')
const searchArtist = ref('')
const selectedGenre = ref('')

// Собираем уникальные жанры из всех песен
const genres = computed(() => {
  const all = props.songs.map(s => s.genre).filter(Boolean)
  return [...new Set(all)].sort()
})

// Фильтруем песни при изменении любого поля
watch([searchTitle, searchArtist, selectedGenre], () => {
  const filtered = props.songs.filter(song => {
    const matchesTitle = song.title.toLowerCase().includes(searchTitle.value.toLowerCase())
    const matchesArtist = song.artist.toLowerCase().includes(searchArtist.value.toLowerCase())
    const matchesGenre = selectedGenre.value === '' || song.genre === selectedGenre.value
    
    return matchesTitle && matchesArtist && matchesGenre
  })
  
  emit('update', filtered)
})
</script>

<template>
  <div class="filters-panel">
    <div class="filter-group">
      <label>Название</label>
      <input v-model="searchTitle" type="text" placeholder="Поиск по названию..." />
    </div>
    
    <div class="filter-group">
      <label>Исполнитель</label>
      <input v-model="searchArtist" type="text" placeholder="Поиск по исполнителю..." />
    </div>
    
    <div class="filter-group">
      <label>Жанр</label>
      <select v-model="selectedGenre">
        <option value="">Все жанры</option>
        <option v-for="genre in genres" :key="genre" :value="genre">
          {{ genre }}
        </option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.filters-panel {
  display: flex;
  gap: 16px;
  background: white;
  padding: 16px 20px;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  border: 1px solid #f3f4f6;
  flex-wrap: wrap; 
}

.filter-group {
  flex: 1;
  min-width: 180px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-group label {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
}

.filter-group input,
.filter-group select {
  padding: 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-family: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.filter-group input:focus,
.filter-group select:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
}
</style>