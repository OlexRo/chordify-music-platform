// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// Модели Prisma
import { Genre } from '@prisma/client'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// DTO для передачи данных при создании жанра
import { CreateGenreInput } from './dto/create-genre.input'
// DTO для передачи данных при обновлении жанра
import { UpdateGenreInput } from './dto/update-genre.input'
// Работа с файлами в graphQL
import { FileUpload } from 'graphql-upload-minimal'
// Функция для загрузки фото жанры
import { saveGenrePhotoUtils } from 'src/common/utils/saveGenrePhotoUtils'

@Injectable()
export class GenreService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех жанров
  async findAllGenres(): Promise<Genre[]> {
    try{
      return await this.prisma.genre.findMany({
        orderBy: { createdAt: 'desc' },
        include: { Song: { include: { Album: { include: { Singer: true } } } } }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

    async findAllGenresNew(): Promise<Genre[]> {
    try{
      return await this.prisma.genre.findMany({
        orderBy: { createdAt: 'asc' },
        include: { Song: { include: { Album: { include: { Singer: true } } } } }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для вывода альбома по id
  async findOneGenre(genreId: number): Promise<Genre> {
    const genre = await this.prisma.genre.findUnique({
      where: { id: genreId },
      include: { 
        Song: { 
          include: { 
            Album: true,
            Singer: true
          } 
        } 
      }
    });
    if (!genre) throw new NotFoundException(`Жанр с id ${ genreId } не найден`);
    try {
      return genre;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для создания жанра
  async createGenre(
    userId: number,
    createGenreInput: CreateGenreInput,
    file?: FileUpload
  ): Promise<Genre> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${ userId } не найден`);
    try {
      const photoPath = await saveGenrePhotoUtils(file);
      const genreDate = { 
        ...createGenreInput,
        photoPath, 
        userId 
      };
      return await this.prisma.genre.create({ data: genreDate });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для обновления жанра
  async updateGenre(
    genreId: number,
    updateGenreInput: UpdateGenreInput,
    file?: FileUpload
  ): Promise<Genre> {
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) throw new NotFoundException(`Жанр с id ${genreId} не найден`);
    try {
      // Изменяем логику: сохраняем фото только если файл передан
      const photoPath = file ? await saveGenrePhotoUtils(file) : undefined;
      const genreData = {
        ...updateGenreInput,
        ...(photoPath !== undefined && { photoPath })
      };
      return await this.prisma.genre.update({
        where: { id: genreId },
        data: genreData
      })
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  };
  
  // Метод для удаления жанра
  async deleteGenre(genreId: number): Promise<Genre> {
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) throw new NotFoundException(`Жанр с id ${ genreId } не найден`);
    try {
      return this.prisma.genre.delete({ where: { id: genreId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
