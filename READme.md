## Запуск проекта

### Первый запуск
```
# 1. Скопировать окружение
cp .env.example .env

# 2. Отредактировать .env (секреты, пароли)

# 3. Собрать и запустить
docker compose build --no-cache
docker compose up -d

# 4. Приложение доступно на
-----------------------------
http://localhost:3000

Swagger: http://localhost:3000/swagger

API: http://localhost:3000/api
-------------------------------

```
### Полезные команды
```
# Запуск контейнеров
docker compose up -d

# Остановка контейнеров
docker compose down

# Остановка контейнеров + удаление данных MySQL
docker compose down -v

# Логи приложения
docker compose logs -f app

# ESLint
npm run lint

# Prettier
npm run format

# TypeScript проверка
npm run typecheck
```

## Миграции
```
# Создать миграцию из изменений entity
npm run migration:generate

# Применить миграции (также выполняется автоматически при старте)
npm run migration:run

# Откатить последнюю миграцию
npm run migration:revert

# Показать статус миграций
npm run migration:show
```

## ERD схема
![alt text](docs/img/db_schema.png)

## Эндпоинты

### Аутентификация

- POST /auth/signup - Регистрация. Возвращает access + refresh токены
- POST /auth/signin - Вход. Опциональный deviceId для multi-device
- POST /auth/signin/new_token - Обновление токенов (token rotation)
- GET /auth/logout Logout с текущего устройства
- GET /auth/logout/all - Logout со всех устройств (инвалидирует все refresh-токены + инкрементирует tokenVersion)
- GET /auth/info -	Профиль текущего пользователя

### Файлы (текущего пользователя)
- POST	/files/upload	Загрузка файла (multipart/form-data, field: file)
- GET	/files/list?page=1&list_size=10	Список файлов с пагинацией
- GET	/files/:id	Метаданные файла
- GET	/files/download/:id	Скачивание файла (streaming)
- PUT	/files/update/:id	Замена файла (multipart/form-data, field: file)
- DELETE	/files/delete/:id	Удаление файла (БД + диск)

## Документации

### Swagger
`http://localhost:3000/swagger`

### АПИ Маршруты
`http://localhost:3000/api`

### Основные библиотеки

- express - фреймворк
- routing-controllers - Декораторный роутинг, DI, авторизация
- typedi для Dependency Injection
- typeorm ORM для MySQL
- jsonwebtoken JWT-токены (access + refresh)
- bcrypt Хеширование паролей
- multer Загрузка файлов (multipart/form-data)
- joi Валидация env-переменных
- class-validator Валидация DTO
- winston Логирование
- swagger-ui-express Swagger UI
- helmet Безопасность заголовков
- compression Gzip-сжатие ответов
- express-rate-limit - Rate limiting

