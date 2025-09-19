# Backend API для интернет-магазина спортивной обуви

Express.js API сервер с MongoDB для управления товарами, заказами и корзиной покупок.

## Установка

\`\`\`bash
npm install
\`\`\`

## Настройка

Создайте файл `.env` на основе `.env.example`:

\`\`\`env
MONGODB_URI=mongodb://localhost:27017/sports-shoes-store
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
\`\`\`

## Инициализация базы данных

\`\`\`bash
# Создание коллекций и индексов
npm run setup-db

# Заполнение тестовыми данными
npm run seed-db
\`\`\`

## Запуск

\`\`\`bash
# Режим разработки
npm run dev

# Продакшн
npm start
\`\`\`

## API Документация

### Товары
- `GET /api/products` - Список товаров
- `GET /api/products/:id` - Детали товара

### Корзина
- `GET /api/cart/:sessionId` - Корзина пользователя
- `POST /api/cart` - Добавить в корзину
- `PUT /api/cart/:itemId` - Обновить товар
- `DELETE /api/cart/:itemId` - Удалить товар

### Заказы
- `GET /api/orders/:sessionId` - Заказы пользователя
- `POST /api/orders` - Создать заказ

### Категории
- `GET /api/categories` - Список категорий
- `GET /api/categories/brands` - Список брендов

### Поиск
- `GET /api/search?q=query` - Поиск товаров
