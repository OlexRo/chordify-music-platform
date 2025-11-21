// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при обновлении пользователя
import { UpdateUserInput } from './dto/update-user.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import {
  Singer,
  User,
  UserRole
} from '@prisma/client'
// Работа с файлами в graphQL
import { FileUpload } from 'graphql-upload-minimal'
// Функция для загрузки фото пользователя
import { saveUserPhotoUtils } from '../../common/utils/saveUserPhotoUtils'

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для получения всех пользователей
  async findAllUsers(): Promise<User[]> {
    try {
      return this.prisma.user.findMany({
        include: { Singer: { 
          include: { 
            SingerCountry: { include: { Country: true } },
            SingerLanguage: { include: { Language: true } },
            SingerAward: { include: { Award: true } },
            Album: { include: { Song: { include: { Genre: true } } } } 
          } 
          }, 
          BlockedUser: true,
        }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для вывода пользователя по id
  async findOneUser(userId: number): Promise<User & { singers?: Singer[] }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    try {
      if (user.role === UserRole.singer) {
        const userWithSinger = await this.prisma.user.findUnique({
          where: { id: userId },
          include: {
            Singer: {
              include: {
                SingerLanguage: { include: { Language: true } },
                SingerCountry: { include: { Country: true } },
                SingerAward: { include: { Award: true } },
                Album: true,
                Song: { include: { Genre: true } }
              }
            },
            BlockedUser: true,
            Playlist: true,
          }
        });
        return { ...userWithSinger, singers: userWithSinger.Singer || [] };
      }
      return { ...user, singers: [] };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  };

  // Метод для обновления пользователя
  async updateUser(
    userId: number,
    updateUserInput: UpdateUserInput,
    file?: FileUpload
  ): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    try {
      const photoPath = await saveUserPhotoUtils(file);
      const userData = { ...updateUserInput, photoPath };
      return this.prisma.user.update({
        where: { id: userId },
        data: userData,
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод удаления пользователя
  async deleteUser(userId: number): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id: userId }});
    if (!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    try {
      return this.prisma.user.delete({ where: {id: userId }});
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для смены роли пользователя
  async changeUserRole(
    userId: number,
    role: UserRole
  ): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    try {
      return this.prisma.user.update({
        where: { id: userId },
        data: { role }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // // Метод для загрузки фото
  // async uploadPhotoUser(
  //   userId: number,
  //   file: FileUpload
  // ): Promise<boolean> {
  //   const user = await this.prisma.user.findUnique({ where: { id: userId } });
  //   if (!user) throw new BadRequestException(`Пользователь с id ${ userId } не найден`);
  //   try {
  //     const photoPath = await saveUserPhotoUtils(file);
  //     await this.prisma.user.update({
  //       where: { id: userId },
  //       data: { photoPath }
  //     });
  //     return true;
  //   } catch (error) {
  //     if (error instanceof NotFoundException) throw error;
  //     throw new Error(`Неизвестная ошибка: ${ error.message }`);
  //   }
  // };
}
