# README.md

## Описание проекта

Данный проект представляет собой систему управления данными с использованием GraphQL и других современных технологий.

---

## Установка зависимостей

### 1. GraphQL и Apollo Server

**Команда установки:**
```bash
npm install @nestjs/graphql @nestjs/apollo graphql apollo-server-express
```
- **Назначение:** Добавляет поддержку GraphQL в приложение NestJS. `apollo-server-express` используется для запуска сервера GraphQL.

---

### 2. Prisma Client и CLI

**Команды установки:**
```bash
npm install @prisma/client
npm install -D prisma
```
- **Назначение:** Используется для взаимодействия с базой данных.

**Инициализация Prisma:**
```bash
npx prisma init
```
**Применение миграций:**
```bash
npx prisma migrate dev --name init
```
**Prisma Studio:**
```bash
npx prisma studio
```
- **Назначение:** Управление схемой базы данных и просмотр данных через GUI.

---

### 3. PostgreSQL

**Команда установки:**
```bash
npm install pg
```
- **Назначение:** Драйвер PostgreSQL для работы с базой данных.

---

### 4. Аутентификация и авторизация (JWT)

**Команда установки:**
```bash
npm install @nestjs/jwt @nestjs/passport passport passport-jwt
```
- **Назначение:** Реализует защиту API с использованием JWT.

**Дополнительные типы:**
```bash
npm install --save-dev @types/passport-jwt
```

---

### 5. Swagger

**Команда установки:**
```bash
npm install @nestjs/swagger
```
- **Назначение:** Генерация документации OpenAPI для API.

---

### 6. Nodemailer

**Команда установки:**
```bash
npm install nodemailer
```
- **Назначение:** Отправка email-уведомлений.

---

### 7. Хэширование паролей

**Команда установки:**
```bash
npm install argon2
```
- **Назначение:** Шифрование паролей перед их сохранением в базе данных.

---

### 8. Apollo Client для взаимодействия с GraphQL

**Команда установки:**
```bash
npm install @apollo/client graphql
```
- **Назначение:** Клиент для взаимодействия с GraphQL API.

---

### 9. Конфигурация проекта

**Команда установки:**
```bash
npm install @nestjs/config
```
- **Назначение:** Управление переменными окружения и настройками проекта.

---

### 10. Валидация данных

**Команда установки:**
```bash
npm install class-validator class-transformer
```
- **Назначение:** Обеспечение валидации данных в DTO (Data Transfer Object).

---

### 11. Работа с датами

**Команда установки:**
```bash
npm install dayjs
```
- **Назначение:** Удобное управление датами и временем.

---

## Команды для генерации ресурсов

**Создание нового ресурса:**
```bash
nest g resource <resource-name>
```
- **Пример:** Генерация модуля для управления пользователями:
```bash
nest g resource user
```
npm i graphql-upload-minimal
