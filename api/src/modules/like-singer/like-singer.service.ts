// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при добавлении певца в избранное
import { CreateLikeSingerInput } from './dto/create-like-singer.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import { LikeSinger } from '@prisma/client'

@Injectable()
export class LikeSingerService {
  constructor(private readonly prisma: PrismaService) {}

  async findUserAllSingers(): Promise<LikeSinger[]> {
    try {
      return this.prisma.likeSinger.findMany({
        include: {
          Singer: {
            include: {
              User: true,
              Album: { include: { Song: { include: { Genre: true } } } }
            }
          }
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для вывода всех избранных певцов
  async findAllLikeSingers(userId: number): Promise<LikeSinger[]> {
    try {
      return this.prisma.likeSinger.findMany({
        where: { userId: userId, flag: true },
        include: {
          Singer: {
            include: {
              User: true,
              Album: { include: { Song: { include: { Genre: true } } } }
            }
          }
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для добавления певца в избранное
  async createLikeSinger(createLikeSingerInput: CreateLikeSingerInput): Promise<LikeSinger> {
    const { userId, singerId } = createLikeSingerInput;
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if(!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if (!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    const existingLike = await this.prisma.likeSinger.findFirst({ where: { userId, singerId } });
    if (existingLike) throw new NotFoundException(`Певец с id ${ singerId } уже добавлен в избранное у пользователя с id ${ userId }`);
    try {
      return this.prisma.likeSinger.create({ data: { userId, singerId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления певца из избранного
  async deleteLikeSinger(userId: number, singerId: number): Promise<LikeSinger> {
    const likeSinger= await this.prisma.likeSinger.findFirst({ where: { userId, singerId } });
    if (!likeSinger) throw new NotFoundException(`Певец с id ${ singerId } не найден в избранном пользователя с id ${ userId }`);
    try {
      return this.prisma.likeSinger.delete({ where: { id: likeSinger.id } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
