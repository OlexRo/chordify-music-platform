// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при добавлении альбома в избранное
import { CreateLikeAlbumInput } from './dto/create-like-album.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import { LikeAlbum } from '@prisma/client'

@Injectable()
export class LikeAlbumService {
  constructor(private readonly prisma: PrismaService) {}

    // Метод для вывода всех избранных альбомов
    async findAllLikeAlbumsGlobal(): Promise<LikeAlbum[]> {
      try {
        return this.prisma.likeAlbum.findMany({
          include: {
            Album: {
              include: {
                Singer: true,
                Song: { include: { Genre: true } }
              }
            }
          },
        });
      } catch (error) {
        if (error instanceof NotFoundException) throw error;
        throw new Error(`Неизвестная ошибка: ${ error.message }`);
      }
    };

  // Метод для вывода всех избранных альбомов
  async findAllLikeAlbums(userId: number): Promise<LikeAlbum[]> {
    try {
      return this.prisma.likeAlbum.findMany({
        where: { userId: userId, flag: true },
        include: {
          Album: {
            include: {
              Singer: true,
              Song: { include: { Genre: true } }
            }
          }
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для добавления альбома в избранное
  async createLikeAlbum(createLikeAlbumInput: CreateLikeAlbumInput): Promise<LikeAlbum> {
    const { userId, albumId } = createLikeAlbumInput;
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if(!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    const album = await this.prisma.album.findUnique({ where: { id: albumId } });
    if (!album) throw new NotFoundException(`Альбом с id ${ albumId } не найден`);
    const existingLike = await this.prisma.likeAlbum.findFirst({ where: { userId, albumId } });
    if (existingLike) throw new NotFoundException(`Альбом с id ${ albumId } уже добавлен в избранное у пользователя с id ${userId}`);
    try {
      return this.prisma.likeAlbum.create({ data: { userId, albumId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления альбома из избранного
  async deleteLikeAlbum(userId: number, albumId: number): Promise<LikeAlbum> {
    const likeAlbum = await this.prisma.likeAlbum.findFirst({ where: { userId, albumId } });
    if (!likeAlbum) throw new NotFoundException(`Альбом с id ${ albumId } не найден в избранном пользователя с id ${userId}`);
    try {
      return this.prisma.likeAlbum.delete({ where: { id: likeAlbum.id } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}