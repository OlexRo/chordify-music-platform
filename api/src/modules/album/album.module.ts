// Декоратор @Module
import { Module } from '@nestjs/common';
// Сервис, который содержит бизнес-логику
import { AlbumService } from './album.service';
// Резолвер для обработки GraphQL запросов
import { AlbumResolver } from './album.resolver';
// Сервис для взаимодействия с базой данных
import { PrismaService } from '../../../prisma/prisma.service';
// Модуль конфигурации и сервиса конфигурации
import {
  ConfigModule,
  ConfigService
} from '@nestjs/config';
// Для работы с JWT
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRE') || '1h' },
      })
    })
  ],
  providers: [
    AlbumResolver,
    AlbumService,
    PrismaService
  ],
})
export class AlbumModule {}
