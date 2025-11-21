// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при создании альбома
import { CreateAlbumInput } from './dto/create-album.input'
// DTO для передачи данных при обновлении альбома
import { UpdateAlbumInput } from './dto/update-album.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import { Album, Song } from '@prisma/client'
// Работа с файлами в graphQL
import { FileUpload } from 'graphql-upload-minimal'
// Функция для загрузки фото альбома
import { saveAlbumPhotoUtils } from '../../common/utils/saveAlbumPhotoUtils'

@Injectable()
export class AlbumService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех альбомов
  async findAllAlbums(): Promise<Album[]> {
    try {
      return await this.prisma.album.findMany({
        include: {
          Singer: true,
          Song: { include: { Genre: true } }
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для вывода альбома по ID
  async findOneAlbum(albumId: number): Promise<Album> {
    const album = await this.prisma.album.findUnique({
      where: { id: albumId },
      include: {
        Singer: { include: { User: true } },
        Song: true,
      },
    });
    if (!album) throw new NotFoundException(`Альбом с id ${ albumId } не найден`);
      try {
        return album;
      } catch (error) {
        if (error instanceof NotFoundException) throw error;
        throw new Error(`Неизвестная ошибка: ${ error.message }`);
      }
    };
    async getRecommendedAlbums(userId: number): Promise<Album[]> {
    const favoriteAlbums = await this.prisma.likeAlbum.findMany({
      where: { userId, flag: true },
      include: { Album: true },
    });
    if (favoriteAlbums.length === 0) {
      return [];
    }
    const artistIds = favoriteAlbums.map(
      (likeAlbum) => likeAlbum.Album.singerId,
    );
    const favoriteAlbumIds = favoriteAlbums.map(
      (likeAlbum) => likeAlbum.albumId,
    );
    return this.prisma.album.findMany({
      where: {
        singerId: { in: artistIds },
        id: { notIn: favoriteAlbumIds },
        statusAlbum: false, // Только не заблокированные альбомы
      },
      include: {
        Singer: true,
        Song: { include: { Genre: true } },
      },
      orderBy: { releaseDate: 'desc' }, // Сначала новые альбомы
      take: 20, // Лимит рекомендуемых альбомов
    });
  }

  // Метод для создания альбома
  async createAlbum(
    singerId: number,
    createAlbumInput: CreateAlbumInput,
    file?: FileUpload
  ): Promise<Album> {
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if (!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    try {
      const photoPath = await saveAlbumPhotoUtils(file);
      const albumData = {
        ...createAlbumInput,
        photoPath,
        singerId
      };
      return await this.prisma.album.create({ data: albumData });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для обновления альбома
  async updateAlbum(
    albumId: number,
    updateAlbumInput: UpdateAlbumInput,
    file?: FileUpload
  ): Promise<Album> {
    const album = await this.prisma.album.findUnique({ where: { id: albumId } });
    if (!album) throw new NotFoundException(`Альбом с id ${ albumId } не найден`);
    try {
      const photoPath = file ? await saveAlbumPhotoUtils(file) : undefined;
      const albumData = {
        ...updateAlbumInput,
        ...(photoPath !== undefined && { photoPath })
      };
      return await this.prisma.album.update({
        where: { id: albumId },
        data: albumData,
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления альбома
  async deleteAlbum(albumId: number): Promise<Album> {
    const album = await this.prisma.album.findUnique({ where: { id: albumId } });
    if (!album) throw new NotFoundException(`Альбом с id ${ albumId } не найден`);
    try {
      return this.prisma.album.delete({ where: { id: albumId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для изменения статуса альбома
  async createAlbumStatus(albumId: number): Promise<Album & { Song: Song[] }> {
    // Находим альбом вместе с его песнями
    const album = await this.prisma.album.findUnique({
      where: { id: albumId },
      include: { Song: true }
    });
    
    if (!album) {
      throw new NotFoundException(`Альбом с id ${albumId} не найден`);
    }

    try {
      // Получаем новый статус для альбома
      const newStatus = !album.statusAlbum;
      
      // Используем транзакцию для атомарного обновления
      const [updatedAlbum] = await this.prisma.$transaction([
        // Обновляем статус альбома
        this.prisma.album.update({
          where: { id: albumId },
          data: { statusAlbum: newStatus },
          include: { Song: true } // Включаем песни в результат
        }),
        
        // Обновляем статус всех песен альбома
        this.prisma.song.updateMany({
          where: { albumId: albumId },
          data: { statusSong: newStatus },
        }),
      ]);

      return updatedAlbum;
      
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }
}
