// Палитра — подобрана так, чтобы белый текст читался на любом фоне
const COLORS = [
  '#3b82f6', // синий
  '#22c55e', // зелёный
  '#f59e0b', // оранжевый
  '#ef4444', // красный
  '#8b5cf6', // фиолетовый
  '#06b6d4', // бирюзовый
  '#ec4899', // розовый
  '#84cc16', // лайм
]

// Простой хэш от строки → индекс в палитре
function hashIndex(str, max) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % max
}

/**
 * Возвращает { letter, color } для аватара.
 * @param {string} name — имя или логин пользователя
 */
export function getAvatar(name) {
  const safe = (name || '?').trim()
  const letter = safe.charAt(0).toUpperCase() || '?'
  const color = COLORS[hashIndex(safe, COLORS.length)]
  return { letter, color }
}
