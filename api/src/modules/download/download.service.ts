// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при добавлении песни в скаченное
import { CreateDownloadInput } from './dto/create-download.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import { Download } from '@prisma/client'

@Injectable()
export class DownloadService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllDownloadGlobal(): Promise<Download[]> {
    try {
      return this.prisma.download.findMany({
        include: {
          Song: {
            include: {
              Album: true,
              Singer: true,
              Genre: true,
            }
          }
        }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод вывода всех скаченных песен
  async findAllDownload(userId: number): Promise<Download[]> {
    try {
      return this.prisma.download.findMany({
        where: { userId: userId, flag: true },
        include: {
          Song: {
            include: {
              Album: true,
              Singer: true,
              Genre: true,
            }
          }
        }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод добавления песни в скаченное
  async createDownload(createDownload: CreateDownloadInput): Promise<Download> {
    const { userId, songId } = createDownload;
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if(!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${ songId } не найдена`);
    const existingDownload = await this.prisma.download.findFirst({ 
      where: { userId, songId } 
    });
    if (existingDownload) return existingDownload;
    try {
      return this.prisma.download.create({ 
        data: { userId, songId, flag: true } 
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления песни из скаченного
  async deleteDownload(userId: number, songId: number): Promise<Download> {
    const download = await this.prisma.download.findFirst({ where: { userId, songId } });
    if (!download) throw new NotFoundException(`Песня с id ${ songId } не найдена в скаченном пользователя с id ${userId}`);
    // Удаляем запись
    return this.prisma.download.delete({ where: { id: download.id } });
  };
}