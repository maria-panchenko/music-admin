import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import fs from 'fs'
import bcrypt from 'bcryptjs'

const app = express()
const PORT = 3001
const JWT_SECRET = 'MusicSite_SuperSecretKey_2026'

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())

// Чтение и запись БД
const getDb = () => JSON.parse(fs.readFileSync('./db.json', 'utf-8'))
const saveDb = (data) => fs.writeFileSync('./db.json', JSON.stringify(data, null, 2))
// --- РЕГИСТРАЦИЯ ---

app.post('/api/register', async (req, res) => {
  const { name, login, password } = req.body

  // Валидация
  if (!name || !login || !password) {
    return res.status(400).json({ error: 'Заполните все поля' })
  }
  if (login.length < 3) {
    return res.status(400).json({ error: 'Логин должен быть не короче 3 символов' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Пароль должен быть не короче 6 символов' })
  }

  const db = getDb()
  if (!db.users) db.users = []

  // Проверка на занятость логина
  const exists = db.users.find((u) => u.login.toLowerCase() === login.toLowerCase())
  if (exists) {
    return res.status(409).json({ error: 'Пользователь с таким логином уже существует' })
  }

  // Хэшируем пароль
  const hashedPassword = await bcrypt.hash(password, 10)

  // Новый пользователь — всегда роль 'user'
  const newUser = {
    id: Date.now(),
    login: login.trim(),
    password: hashedPassword,
    name: name.trim(),
    role: 'user',
    isBlocked: false,
  }

  db.users.push(newUser)
  saveDb(db)

  // Сразу выдаём токен (как при логине)
  const payload = { id: newUser.id, login: newUser.login, name: newUser.name, role: newUser.role }
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' })

  res.status(201).json({
    token,
    role: newUser.role,
    name: newUser.name,
  })
})
// АВТОРИЗАЦИЯ
app.post('/api/login', async (req, res) => {
  const { login, password } = req.body
  const db = getDb()

  const user = (db.users || []).find((u) => u.login === login)

  if (!user) {
    return res.status(401).json({ error: 'Неверный логин или пароль' })
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: 'Ваш аккаунт заблокирован' })
  }

  // Проверка пароля: поддерживаем и bcrypt-хэш, и открытый (для старых юзеров)
  let validPassword = false
  if (user.password.startsWith('$2')) {
    validPassword = await bcrypt.compare(password, user.password)
  } else {
    validPassword = user.password === password
    // Автоматически перехэшируем старый пароль при первом успешном входе
    if (validPassword) {
      user.password = await bcrypt.hash(password, 10)
      saveDb(db)
    }
  }

  if (!validPassword) {
    return res.status(401).json({ error: 'Неверный логин или пароль' })
  }

  const payload = {
    id: user.id,
    login: user.login,
    name: user.name || user.login,
    role: user.role,
  }
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' })
  res.json({ token, role: user.role, name: user.name || user.login })
})

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]
  if (!token) return res.status(401).json({ error: 'Токен отсутствует' })

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Неверный токен' })

    const db = getDb()
    const freshUser = (db.users || []).find((u) => u.id === decoded.id)

    if (!freshUser) return res.status(401).json({ error: 'Пользователь не найден' })
    if (freshUser.isBlocked) return res.status(403).json({ error: 'Аккаунт заблокирован' })

    req.user = {
      id: freshUser.id,
      login: freshUser.login,
      name: freshUser.name || freshUser.login, // добавили name
      role: freshUser.role,
    }
    next()
  })
}

// --- CRUD ---

app.get('/api/me', authenticateToken, (req, res) => {
  res.json(req.user) // { id, login, name, role }
})

// Получить все песни (доступно всем)
app.get('/api/songs', (req, res) => {
  res.json(getDb().songs)
})

// Создать песню (только админ)
app.post('/api/songs', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только админ' })
  const db = getDb()
  const newSong = { ...req.body, id: Date.now() }
  db.songs.push(newSong)
  saveDb(db)
  res.status(201).json(newSong)
})

// Обновить песню (админ и редактор)
app.put('/api/users/:id/role', authenticateToken, (req, res) => {
  logAction(req.user.login, 'change_role', `${db.users[userIndex].login} → ${req.body.role}`)
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Только админ может менять роли' })
  const db = getDb()
  const userId = parseInt(req.params.id)
  const userIndex = db.users.findIndex((u) => u.id === userId)

  if (userIndex === -1) return res.status(404).json({ error: 'Пользователь не найден' })
  if (db.users[userIndex].login === 'admin')
    return res.status(400).json({ error: 'Нельзя менять роль главному админу' })

  db.users[userIndex].role = req.body.role
  saveDb(db)
  res.json({
    success: true,
    user: {
      id: db.users[userIndex].id,
      login: db.users[userIndex].login,
      name: db.users[userIndex].name || db.users[userIndex].login,
      role: db.users[userIndex].role,
      isBlocked: db.users[userIndex].isBlocked,
    },
  })
})

// Удалить песню (только админ)
app.delete('/api/songs/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Только админ может удалять' })
  const db = getDb()
  db.songs = db.songs.filter((s) => s.id != req.params.id)
  saveDb(db)
  res.json({ success: true })
})

// --- КОММЕНТАРИИ ---

// Получить комментарии к конкретной песне
app.get('/api/songs/:id/comments', (req, res) => {
  const db = getDb()
  const allComments = db.comments || []
  const songComments = allComments.filter((c) => c.songId == req.params.id)
  res.json(songComments)
})

// Добавить комментарий (только для авторизованных)
app.post('/api/songs/:id/comments', authenticateToken, (req, res) => {
  const db = getDb()
  if (!db.comments) db.comments = []

  const newComment = {
    id: Date.now(),
    songId: parseInt(req.params.id),
    author: req.user.login, // Имя пользователя из токена
    text: req.body.text,
    date: new Date().toLocaleString('ru-RU'),
  }

  db.comments.push(newComment)
  saveDb(db)
  res.status(201).json(newComment)
})

// --- УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ (Только для админа) ---

// Получить список всех пользователей
app.get('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Доступ запрещён' })
  const db = getDb()
  // Убираем пароли из ответа в целях безопасности
  const safeUsers = (db.users || []).map((u) => ({
    id: u.id,
    login: u.login,
    name: u.name || u.login,
    role: u.role,
    isBlocked: u.isBlocked,
  }))
  res.json(safeUsers)
})

// Изменить роль пользователя
app.put('/api/users/:id/role', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin')
    return res.status(403).json({ error: 'Только админ может менять роли' })
  const db = getDb()
  const userId = parseInt(req.params.id)
  const userIndex = db.users.findIndex((u) => u.id === userId)

  if (userIndex === -1) return res.status(404).json({ error: 'Пользователь не найден' })
  if (db.users[userIndex].login === 'admin')
    return res.status(400).json({ error: 'Нельзя менять роль главному админу' })

  db.users[userIndex].role = req.body.role
  saveDb(db)
  res.json({
    success: true,
    user: {
      id: db.users[userIndex].id,
      login: db.users[userIndex].login,
      role: db.users[userIndex].role,
      isBlocked: db.users[userIndex].isBlocked,
    },
  })
})

// Заблокировать / Разблокировать пользователя
app.put('/api/users/:id/block', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только админ' })
  const db = getDb()
  const userId = parseInt(req.params.id)
  const userIndex = db.users.findIndex((u) => u.id === userId)

  if (userIndex === -1) return res.status(404).json({ error: 'Пользователь не найден' })
  if (db.users[userIndex].login === 'admin')
    return res.status(400).json({ error: 'Нельзя заблокировать главного админа' })

  db.users[userIndex].isBlocked = !db.users[userIndex].isBlocked // Переключаем статус
  saveDb(db)
  res.json({ success: true, isBlocked: db.users[userIndex].isBlocked })
})

// Удалить пользователя
app.delete('/api/users/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Только админ' })
  const db = getDb()
  const userId = parseInt(req.params.id)

  if (db.users.find((u) => u.id === userId)?.login === 'admin') {
    return res.status(400).json({ error: 'Нельзя удалить главного админа' })
  }

  db.users = db.users.filter((u) => u.id !== userId)
  saveDb(db)
  res.json({ success: true })
})

// --- АНАЛИТИКА ---

// Статистика для дашборда (только админ)
app.get('/api/stats', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Только админ может смотреть аналитику' })
  }

  const db = getDb()
  const songs = db.songs || []
  const users = db.users || []
  const comments = db.comments || []

  // Распределение песен по жанрам
  const genreMap = {}
  songs.forEach((s) => {
    const g = s.genre || 'Без жанра'
    genreMap[g] = (genreMap[g] || 0) + 1
  })
  const genres = Object.entries(genreMap).map(([name, count]) => ({ name, count }))

  // Распределение пользователей по ролям
  const roleMap = { admin: 0, editor: 0, user: 0 }
  users.forEach((u) => {
    if (roleMap[u.role] !== undefined) roleMap[u.role] += 1
  })
  const roles = Object.entries(roleMap).map(([name, count]) => ({ name, count }))

  res.json({
    totalSongs: songs.length,
    totalUsers: users.length,
    totalComments: comments.length,
    genres,
    roles,
  })
})

const logAction = (adminLogin, action, target) => {
  const db = getDb()
  if (!db.logs) db.logs = []
  db.logs.push({
    id: Date.now(),
    admin: adminLogin,
    action,
    target,
    date: new Date().toISOString(),
  })
  saveDb(db)
}

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`)
})
