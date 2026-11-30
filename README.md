# Музыкальный портал — Административная панель

SPA-админка для музыкального каталога с ролевой моделью, CRUD-операциями, комментариями и аналитикой.

**Стек:**

- **Клиент:** Vue 3 (Composition API) + Vite, Vue Router, Pinia, Axios, Chart.js (`vue-chartjs`)
- **Сервер:** Node.js + Express, JWT (`jsonwebtoken`), `bcryptjs`, CORS
- **Данные:** `db.json` (имитация БД с слоем `getDb()` / `saveDb()`)

---

## Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```
### 2. Запуск бэкенда (терминал №1)

```bash
node server.js
```
### 3. Запуск фронтенда (терминал №2)

```bash
npm run dev
```
### 4. Доступ 
```bash
http://localhost:5173
```
