// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при добавлении песни в избранное
import { CreateLikeSongInput } from './dto/create-like-song.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import { LikeSong } from '@prisma/client'

@Injectable()
export class LikeSongService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех избранных песен
  async findAllLikeSongs(userId: number): Promise<LikeSong[]> {
    try {
      return this.prisma.likeSong.findMany({
        where: { userId: userId, flag: true },
        include: { Song: { include: { Album: true, Singer: true, Genre: true } } }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

    // Метод для вывода всех избранных песен
    async GetAllLikedSongsGlobal (): Promise<LikeSong[]> {
      try {
        return this.prisma.likeSong.findMany({
          include: { Song: { include: { Album: true, Singer: true, Genre: true } } }
        });
      } catch (error) {
        if (error instanceof NotFoundException) throw error;
        throw new Error(`Неизвестная ошибка: ${ error.message }`);
      }
    };

  // Метод для добавления песни в избранное
  async createLikeSong(createLikeSongInput: CreateLikeSongInput): Promise<LikeSong> {
    const { userId, songId } = createLikeSongInput;
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if(!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${ songId } не найдена`);
    const existingLike = await this.prisma.likeSong.findFirst({ where: { userId, songId } });
    if (existingLike) throw new NotFoundException(`Песня с id ${ songId } уже добавлена в избранное у пользователя с id ${ userId}`);
    await this.prisma.dislikeSong.deleteMany({ where: { userId, songId } });
    try {
      return this.prisma.likeSong.create({ data: { userId, songId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления песни из избранного
  async deleteLikeSong(userId: number, songId: number): Promise<LikeSong> {
    const likeSong= await this.prisma.likeSong.findFirst({ where: { userId, songId } });
    if (!likeSong) throw new NotFoundException(`Песня с id ${ songId } не найдена в избранном у пользователя с id ${ userId }`);
    try {
      return this.prisma.likeSong.delete({ where: { id: likeSong.id } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
