// Декоратор @Module
import { Module } from '@nestjs/common'
// Сервис аутентификации
import { AuthService } from './auth.service'
// Резолвер для обработки GraphQL запросов
import { AuthResolver } from './auth.resolver'
// Для работы с базой данных через Prisma ORM
import { PrismaService } from '../../../prisma/prisma.service'
// Стратегия JWT для проверки и обработки токенов
import { JwtStrategy } from '../../strategy/jwt.strategy'
// Для интеграции с Passport и обеспечения аутентификации
import { PassportModule } from '@nestjs/passport'
// Для работы с JWT
import { JwtModule } from '@nestjs/jwt'
// Модуль конфигурации и сервиса конфигурации
import { HttpModule } from '@nestjs/axios'
import {
  ConfigModule,
  ConfigService
} from '@nestjs/config'

@Module({
  imports: [
    PassportModule,
    HttpModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRE')},
      }),
    }),
  ],
  providers: [
    AuthResolver,
    AuthService,
    PrismaService,
    JwtStrategy,
  ],
})
export class AuthModule {}
