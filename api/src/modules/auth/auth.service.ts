// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common'
// Для работы с базой данных через Prisma ORM
import { PrismaService } from '../../../prisma/prisma.service'
// Для работы с JWT
import { JwtService } from '@nestjs/jwt'
// DTO для передачи данных при создании пользователя
import { CreateAuthInput } from './dto/create-auth.input'
// Константы ошибок
import { AppError } from '../../common/const/error'
// Для хеширования паролей и сравнения хешей с паролями.
import * as argon2 from 'argon2'
// DTO для передачи данных при входе пользователя
import { LoginUserInput } from './dto/login-user.input'
// Модель пользователя из Prisma
import { User } from '@prisma/client'
// Генерация случайных байт
import * as crypto from 'crypto'
// для отправки электронных писем
const nodemailer = require('nodemailer');
// Роли пользователя
import { HttpService } from '@nestjs/axios'
import { ConfigService } from '@nestjs/config'
import { lastValueFrom } from 'rxjs'
import { UserRole } from '../user/entities/user.entity'
import { AuthResponse } from './dto/auth-response'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  // Метод для генерации JWT-токен
  generateTokens(user: any) {
    const payload = {
      id: user.id,
      userName: user.userName,
      email: user.email,
      role: user.role,
      photoPath: user.photoPath
    };
    return {
      accessToken: this.jwtService.sign(payload),
    }
  };

  // Метод для регистрации пользователя
  async register(createUserInput: CreateAuthInput) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: createUserInput.email
      },
    });
    if (existingUser) throw new NotFoundException(AppError.USER_WITH_THIS_EMAIL_ALREADY_EXISTS);
    const hashedPassword = await argon2.hash(createUserInput.password);
    const user = await this.prisma.user.create({
      data: {
        userName: createUserInput.userName,
        email: createUserInput.email,
        hashedPassword,
        role: createUserInput.role || UserRole.user,
      },
    })
    return this.generateTokens(user);
  };

  //Метод для авторизации пользователя
  async login(loginUserInput: LoginUserInput) {
    const user = await this.prisma.user.findUnique({
      where: { email: loginUserInput.email }
    });
    if (!user || !(await argon2.verify(
        user.hashedPassword,
        loginUserInput.password)
    )) {
      throw new NotFoundException(AppError.INVALID_CREDENTIALS);
    }
    return this.generateTokens(user);
  };

  // Метод для обновления пароля
  async updatePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id: userId} });
    if(!user) throw new NotFoundException(AppError.USER_NOT_FOUND);
    const isPasswordValid = await argon2.verify(
      user.hashedPassword,
      currentPassword
    );
    if(!isPasswordValid) throw new NotFoundException(AppError.INVALID_CREDENTIALS);
    const hashedNewPassword = await argon2.hash(newPassword);
    return this.prisma.user.update({
      where: { id: userId },
      data: { hashedPassword: hashedNewPassword }
    });
  };

  // Метод для отправки токена для смены пароля
  async requestPasswordReset(email: string): Promise<string> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if(!user) throw new NotFoundException(AppError.USER_WITH_THIS_EMAIL_ALREADY_EXISTS);
    // Генерация нового токена длиной в 32 байта и преобразовывает ее в 16-ом формате (hex)
    const resetToken = crypto.randomBytes(32).toString('hex');
    // Сохранение токена в базе данных
    await this.prisma.user.update({
      where: { email },
      data: {
        resetPasswordToken: resetToken,
      },
    });
    // Настройка транспортера для Nodemailer
    const transporter = nodemailer.createTransport({
      // Хост для Mail.ru
      host:  'smtp.mail.ru',
      // Порт для Mail.ru
      port: 587,
      secure: false,
      auth: {
        user: 'roman.ales@mail.ru',
        pass: 'ABTneRtW8xRnNCMQhqkA'
      }
    });
    // Настройка письма
    const mailOptions = {
      from: 'roman.ales@mail.ru',
      to: email,
      subject: 'Сброс пароля',
      text: `Здравствуете! Используйте следующий токен для сброса пароля: ${resetToken}`
    }
    // Отправка письма
    try {
      await transporter.sendMail(mailOptions);
      console.log('Письмо отправлено');
    } catch (error) {
      console.error('Ошибка отправки письма:', error);
    }
    return resetToken;
  };

  // Метод для сброса пароля
  async resetPassword(
    resetToken: string,
    newPassword: string
  ): Promise<void> {
    const user = await this.prisma.user.findFirst({
      where: {
        resetPasswordToken: resetToken,
      },
    });
    if (!user) throw new NotFoundException(AppError.INVALID_TOKEN);
    // Хеширование нового пароля
    const hashedPassword = await argon2.hash(newPassword);
    // Обновление пароля и очистка токена
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        hashedPassword,
        resetPasswordToken: null,
      },
    });
  };

  async yandexAuth(code: string): Promise<AuthResponse> {
    try {
      const tokenResponse = await lastValueFrom(
        this.httpService.post('https://oauth.yandex.ru/token', {
          grant_type: 'authorization_code',
          code,
          client_id: this.configService.get<string>('YANDEX_CLIENT_ID'),
          client_secret: this.configService.get<string>('YANDEX_CLIENT_SECRET'),
        }, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }),
      );
      if (!tokenResponse.data.access_token) {
        throw new Error('Failed to get Yandex token');
      }
      const accessToken = tokenResponse.data.access_token;
      const userInfoResponse = await lastValueFrom(
        this.httpService.get('https://login.yandex.ru/info', {
          headers: {
            Authorization: `OAuth ${accessToken}`,
          },
          params: {
            format: 'json',
          },
        }),
      );
      const yandexUser = userInfoResponse.data;
      let user = await this.prisma.user.findUnique({
        where: { yandexId: yandexUser.id },
      });
      if (!user) {
        user = await this.prisma.user.create({
          data: {
            yandexId: yandexUser.id,
            email: yandexUser.default_email,
            userName: yandexUser.real_name || yandexUser.login,
            hashedPassword: '', 
            role: UserRole.user,
          },
        });
      }
      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('Yandex auth failed');
    }
  }
}
