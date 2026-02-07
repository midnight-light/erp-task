## Запуск проекта

```
# Первый запуск (сборка образа + старт)
docker compose build --no-cache

# Последующие запуски (если код/зависимости не менялись)
docker compose up -d

# Если изменились зависимости
docker compose up -d --build

# Посмотреть логи
docker compose logs -f app
docker compose logs -f mysql

# Зайти в контейнер
docker compose exec app sh
docker compose exec mysql mysql -u root -pmysql erp_aero_t_task

# Полная остановка
docker compose down

# Остановка + удаление данных MySQL
docker compose down -v
```

### Миграции
```
# создать пустой файл миграции
npm migration:create

# создать миграцию
npm migration:generate

# применить миграции
npm migration:create

# откатить миграции
npm migration:revert

# получить информацию о миграциях
npm migration:show
```