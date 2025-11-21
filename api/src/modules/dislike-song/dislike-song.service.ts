// Декоратор для создания сервиса
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
// DTO для передачи данных при добавлении песни в не нравится
import { CreateDislikeSongInput } from './dto/create-dislike-song.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import {
  DislikeSong,
  LikeSong
} from '@prisma/client'

@Injectable()
export class DislikeSongService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех не понравившихся песен
  async findAllDislikeSongsGlobal(): Promise<DislikeSong[]> {
    try {
      return this.prisma.dislikeSong.findMany({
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

  // Метод для вывода всех не понравившихся песен
  async findAllDislikeSongs(userId: number): Promise<DislikeSong[]> {
    try {
      return this.prisma.dislikeSong.findMany({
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

  // Метод для добавления песни в не нравится
  async createDislikeSong(createDislikeSongInput: CreateDislikeSongInput): Promise<DislikeSong> {
    const { userId, songId } = createDislikeSongInput;
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${ songId } не найдена`);
    const existingDislike = await this.prisma.dislikeSong.findFirst({ where: { userId, songId } });
    if (existingDislike) throw new ConflictException(`Песня с id ${ songId } уже добавлена в не нравится у пользователя с id ${ userId }`);
    await this.prisma.likeSong.deleteMany({ where: { userId, songId } });
    return this.prisma.dislikeSong.create({ data: { userId, songId } });
  };

  // Метод для удаления песни из не нравится
  async deleteDislikeSong(userId: number, songId: number): Promise<LikeSong> {
    const dislikeSong= await this.prisma.dislikeSong.findFirst({ where: { userId, songId } });
    if (!dislikeSong) throw new NotFoundException(`Песня с id ${ songId } не найдена в не нравится у пользователя с id ${ userId }`);
    return this.prisma.dislikeSong.delete({ where: { id: dislikeSong.id } });
  };
}
