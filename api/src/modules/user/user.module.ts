// Декоратор @Module
import { Module } from '@nestjs/common'
// Сервис, который содержит бизнес-логику
import { UserService } from './user.service'
// Резолвер для обработки GraphQL запросов
import { UserResolver } from './user.resolver'
// Модуль конфигурации и сервиса конфигурации
import {
  ConfigModule,
  ConfigService
} from '@nestjs/config'
// Сервис для взаимодействия с базой данных
import { PrismaService } from '../../../prisma/prisma.service'
// Сервис аутентификации
import {
  JwtModule,
  JwtService
} from '@nestjs/jwt'
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard'
// Сервис аутентификации
import { HttpModule } from '@nestjs/axios'
import { AuthService } from '../auth/auth.service'

@Module({
  imports: [
    ConfigModule,
    HttpModule,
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
    UserResolver,
    UserService,
    PrismaService,
    JwtService,
    JwtAuthGuard,
    AuthService
  ],
})
export class UserModule {}
