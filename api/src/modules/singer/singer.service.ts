// Декоратор для создания сервиса
import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при создании певца
import { CreateSingerInput } from './dto/create-singer.input'
// DTO для передачи данных при обновлении певца
import { UpdateSingerInput } from './dto/update-singer.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import {
  Album,
  Singer
} from '@prisma/client'
// Работа с файлами в graphQL
import { FileUpload } from 'graphql-upload-minimal'
// Функция для загрузки фото певца
import { Prisma } from '@prisma/client'
import { saveSingerPhotoUtils } from '../../common/utils/saveSingerPhotoUtils'

@Injectable()
export class SingerService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для получения всех певцов
  async findAllSingers(): Promise<Singer[]> {
    try {
      return await this.prisma.singer.findMany({
        include: {
          User: true,
          SingerCountry: { include: { Country: true } },
          SingerLanguage: { include: { Language: true } },
          SingerAward: {include: { Award: true }},
          Album: { include: { Song: { include: { Genre: true } } } }
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для получения певца по id
  async findOneSinger(singerId: number): Promise<Singer & { albums?: Album[] }> {
    const singer = await this.prisma.singer.findUnique({
      where: { id: singerId },
      include: { 
        Album: true,
        SingerCountry: { include: { Country: true } },
        SingerLanguage: { include: { Language: true } },
        SingerAward: { include: { Award: true } },
        Song: { include: { Genre: true } } 
      }
    });
    if (!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    try {
      return {
        ...singer,
        albums: singer.Album || []
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };


  async findRecommendedSingers(userId: number): Promise<Singer[]> {
    try {
      console.log(`Поиск рекомендованных исполнителей для пользователя с ID: ${userId}`);
      const likedSingers = await this.prisma.likeSinger.findMany({
        where: { userId, flag: true },
        include: {
          Singer: {
            include: {
              Song: {
                include: {
                  Genre: true
                }
              }
            }
          }
        }
      });
      console.log(`Найдено ${likedSingers.length} понравившихся исполнителей`);
      if (likedSingers.length === 0) {
        console.log(`У пользователя нет понравившихся исполнителей, выбираем популярных`);
        const result = await this.prisma.singer.findMany({
          take: 10,
          orderBy: {
            LikeSinger: {
              _count: 'desc'
            }
          },
          include: {
            User: true,
            SingerCountry: { include: { Country: true } },
            SingerLanguage: { include: { Language: true } },
            SingerAward: { include: { Award: true } },
            Album: { include: { Song: { include: { Genre: true } } } }
          }
        });
        console.log(`Возвращено ${result.length} популярных исполнителей`);
        return result;
      }
      const likedGenreIds = new Set<number>();
      likedSingers.forEach(like => {
        like.Singer.Song.forEach(song => {
          if (song.Genre) {
            likedGenreIds.add(song.Genre.id);
          }
        });
      });
      console.log(`Найдено ${likedGenreIds.size} уникальных жанров у понравившихся исполнителей`);
      if (likedGenreIds.size === 0) {
        console.log(`Не удалось найти жанры для рекомендованных исполнителей`);
        return [];
      }
      const recommended = await this.prisma.singer.findMany({
        where: {
          NOT: {
            id: {
              in: likedSingers.map(like => like.singerId)
            }
          },
          Song: {
            some: {
              Genre: {
                id: {
                  in: Array.from(likedGenreIds)
                }
              }
            }
          }
        },
        include: {
          User: true,
          SingerCountry: { include: { Country: true } },
          SingerLanguage: { include: { Language: true } },
          SingerAward: { include: { Award: true } },
          Album: { include: { Song: { include: { Genre: true } } } }
        }
      });
      console.log(`Рекомендовано ${recommended.length} исполнителей по жанрам`);
      return recommended;
    } catch (error) {
      console.error(`Ошибка при получении рекомендованных исполнителей: ${error.message}`);
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  // Метод для создания певца
  async createSinger(
    userId: number,
    createSingerInput: CreateSingerInput,
    file?: FileUpload
  ): Promise<Singer> {
    // Проверяем существование пользователя
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    
    // Проверяем уникальность nickName
    const existingNickName = await this.prisma.singer.findUnique({
      where: { nickName: createSingerInput.nickName }
    });
    if (existingNickName) {
      throw new ConflictException('Певец с таким nickName уже существует');
    }

    try {
      const photoPath = await saveSingerPhotoUtils(file);
      const singerData = {
        ...createSingerInput,
        photoPath,
        userId
      };
      return await this.prisma.singer.create({ data: singerData });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          // Определяем, какое поле вызвало ошибку уникальности
          const meta = error.meta as { target: string[] };
          if (meta.target.includes('nickName')) {
            throw new ConflictException('Певец с таким nickName уже существует');
          }
          if (meta.target.includes('userId')) {
            throw new ConflictException('Этот пользователь уже создал певца');
          }
        }
      }
      throw new InternalServerErrorException(`Неизвестная ошибка: ${error.message}`);
    }
  }

  // Метод для обновления певца
  async updateSinger(
    singerId: number,
    updateSingerInput: UpdateSingerInput,
    file?: FileUpload
  ): Promise<Singer> {
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if (!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    try {
      const photoPath = await saveSingerPhotoUtils(file);
      const singerData = { ...updateSingerInput, photoPath };
      return await this.prisma.singer.update({
        where: { id: singerId },
        data: singerData,
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления певца
  async deleteSinger(singerId: number): Promise<Singer> {
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if (!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    try {
      return this.prisma.singer.delete({ where: { id: singerId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для изменения статуса певца
  async createSingerStatus(singerId: number): Promise<Singer> {
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if (!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    try {
      return await this.prisma.singer.update({
        where: { id: singerId },
        data: { statusSinger: !singer.statusSinger },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}