 // Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common';
// DTO для передачи данных при добавлении песни в историю
import { CreateHistoryInput } from './dto/create-history.input';
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service';
// Модели Prisma
import { History } from '@prisma/client';

@Injectable()
export class HistoryService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех песен мз истории
  async findAllHistory(userId: number): Promise<History[]> {
    try {
      return this.prisma.history.findMany({
        where: { userId: userId, flag: true },
        include: {
          Song: {
            include: {
              Album: true,
              Singer: true,
              Genre: true,
            }
          }
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для добавления песни в историю
  async createHistory(createHistoryInput: CreateHistoryInput): Promise<History> {
    const { userId, songId } = createHistoryInput;
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if(!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${ songId } не найдена`);
    const existingHistory = await this.prisma.history.findFirst({ where: { userId, songId } });
    try {
      if (existingHistory) {
        return this.prisma.history.update({
          where: { id: existingHistory.id },
          data: { updatedAt: new Date() }
        });
      } else {
        return this.prisma.history.create({ data: { userId, songId } });
      }
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления песни из истории
  async deleteHistory(userId: number, songId: number): Promise<History> {
    const likeSong= await this.prisma.history.findFirst({ where: { userId, songId } });
    if (!likeSong) throw new NotFoundException(`Песня с id ${ songId } не найдена в истории у пользователя с id ${ userId }`);
    return this.prisma.history.delete({ where: { id: likeSong.id } });
  };
}
