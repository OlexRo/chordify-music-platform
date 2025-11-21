// Функция для создания экземпляра Nest
import { NestFactory } from '@nestjs/core'
// Корневой модуль
import { AppModule } from './modules/app/app.module'
// Глобальные переменные
import { ConfigService } from '@nestjs/config'
// Работа с файлами в graphQL
import { graphqlUploadExpress } from 'graphql-upload-minimal'

import * as express from 'express'
import * as fs from 'node:fs'
import * as path from 'path'

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Максимальный размер и количество файлов для graphQL
  app.use(graphqlUploadExpress({
    maxFileSize: 1000000000, // Максимальный размер файла (например, 10MB)
    maxFiles: 10,          // Максимальное количество файлов
  }));

  // Используем абсолютный путь для папки upload
  const uploadDir = path.join(process.cwd(), 'upload');
  // Создаем папку upload, если её нет
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  app.use('/upload', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.header('Access-Control-Allow-Methods', 'GET');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    express.static(uploadDir)(req, res, next);
  });

  // Настройка CORS
  app.enableCors({
    origin: '*',
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Authorization, x-apollo-operation-name'
  });

  // Настройка порта
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PG_DB_PORT');
  await app.listen(port);
}

// Функция для инициализации приложения
bootstrap().catch(error => {
  console.error(`Произошла ошибка ${error}`);
});
