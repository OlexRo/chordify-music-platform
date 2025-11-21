import { Injectable, NotFoundException } from '@nestjs/common'
import { Song } from '@prisma/client'
import { FileUpload } from 'graphql-upload-minimal'
import { PrismaService } from '../../../prisma/prisma.service'
import { saveSongFileUtils } from '../../common/utils/saveSongFileUtils'
import { saveSongPhotoUtils } from '../../common/utils/saveSongPhotoUtils'
import { CreateSongInput } from './dto/create-song.input'
import { UpdateSongInput } from './dto/update-song.input'

@Injectable()
export class SongService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllSongs(): Promise<Song[]> {
    try {
      return await this.prisma.song.findMany({
        orderBy: { createdAt: 'desc' },
        include: { 
          Album: true, 
          Singer: { include: { User: true } }, 
          Genre: true,
          Collaborators: true
        }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

    async findAllSongsNew(): Promise<Song[]> {
    try {
      return await this.prisma.song.findMany({
        orderBy: { createdAt: 'asc' },
        include: { 
          Album: true, 
          Singer: { include: { User: true } }, 
          Genre: true,
          Collaborators: true
        }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async findOneSong(songId: number): Promise<Song> {
    const song = await this.prisma.song.findUnique({
      where: { id: songId },
      include: { 
        Album: true, 
        Singer: { include: { User: true } }, 
        Genre: true,
        Collaborators: true
      }
    });
    if (!song) throw new NotFoundException(`Песня с id ${songId} не найден`);
    try {
      return song;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async getRecommendedSongs(userId: number): Promise<Song[]> {
    console.log(`[getRecommendedSongs] Начало выполнения для userId=${userId}`);
    try {
      console.log(`[getRecommendedSongs] Получаем лайкнутые песни...`);
      const likedSongs = await this.prisma.likeSong.findMany({
        where: { userId },
        include: { Song: { include: { Genre: true } } }
      });
      console.log(`[getRecommendedSongs] Найдено лайкнутых песен: ${likedSongs.length}`);
      console.log(`[getRecommendedSongs] Получаем скачанные песни...`);
      const downloadedSongs = await this.prisma.download.findMany({
        where: { userId, flag: true },
        include: { Song: { include: { Genre: true } } }
      });
      console.log(`[getRecommendedSongs] Найдено скачанных песен: ${downloadedSongs.length}`);
      if (likedSongs.length === 0 && downloadedSongs.length === 0) {
        console.log(`[getRecommendedSongs] Лайкнутых и скачанных песен нет, возвращаем пустой массив`);
        return [];
      }
      const allRelevantSongs = [...likedSongs, ...downloadedSongs.map(d => ({
        ...d,
        Song: d.Song
      }))];
      console.log(`[getRecommendedSongs] Общее количество релевантных песен: ${allRelevantSongs.length}`);
      const likedGenres = [...new Set(allRelevantSongs.map(item => item.Song.genreId))];
      console.log(`[getRecommendedSongs] Уникальные жанры из лайкнутых/скачанных песен: ${likedGenres}`);
      const likedSongIds = likedSongs.map(like => like.songId);
      const downloadedSongIds = downloadedSongs.map(d => d.songId);
      console.log(`[getRecommendedSongs] ID лайкнутых песен: ${likedSongIds}`);
      console.log(`[getRecommendedSongs] ID скачанных песен: ${downloadedSongIds}`);
      console.log(`[getRecommendedSongs] Получаем дизлайкнутые песни...`);
      const dislikedSongs = await this.prisma.dislikeSong.findMany({
        where: { userId },
        select: { songId: true }
      });
      const dislikedSongIds = dislikedSongs.map(dislike => dislike.songId);
      console.log(`[getRecommendedSongs] ID дизлайкнутых песен: ${dislikedSongIds}`);
      console.log(`[getRecommendedSongs] Формируем рекомендации...`);
      const recommendedSongs = await this.prisma.song.findMany({
        where: {
          genreId: { in: likedGenres },
          id: { 
            notIn: [...new Set([...likedSongIds, ...downloadedSongIds, ...dislikedSongIds])] 
          },
          statusSong: false
        },
        include: { Album: true, Singer: true, Genre: true, Collaborators: true },
        orderBy: { createdAt: 'desc' },
        take: 20
      });
      console.log(`[getRecommendedSongs] Найдено рекомендованных песен: ${recommendedSongs.length}`);
      return recommendedSongs;
    } catch (error) {
      console.error(`[getRecommendedSongs] Ошибка: ${error.message}`, error);
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async createSong(
    singerId: number,
    genreId: number,
    createSongInput: CreateSongInput,
    albumId?: number,
    file?: FileUpload,
    collaboratorIds?: number[]
  ): Promise<Song> {
    let album = null;
    let isSingle = false;
    let isMat = createSongInput.isMat || false;
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if (!singer) throw new NotFoundException(`Певец с id ${singerId} не найден`);
    if (albumId) {
      album = await this.prisma.album.findUnique({ where: { id: albumId } });
      if (!album) throw new NotFoundException(`Альбом с id ${albumId} не найден`);
    } else {
      isSingle = true;
    }
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) throw new NotFoundException(`Жанр с id ${genreId} не найден`);
    // Проверка соавторов
    if (collaboratorIds && collaboratorIds.length > 0) {
      const collaborators = await this.prisma.singer.findMany({
        where: { id: { in: collaboratorIds } }
      });
      if (collaborators.length !== collaboratorIds.length) {
        const foundIds = collaborators.map(c => c.id);
        const notFound = collaboratorIds.filter(id => !foundIds.includes(id));
        throw new NotFoundException(`Певцы с id ${notFound.join(', ')} не найдены`);
      }
    }
    try {
      const songPath = await saveSongFileUtils(file);
      const fileExtension = file ? file.filename.split('.').pop().toLowerCase() : null;
      const songData = {
        singerId,
        genreId,
        ...createSongInput,
        albumId: album ? album.id : null,
        isSingle,
        isMat,
        songPath,
        fileExtension
      };
      // Создаем песню с соавторами в одной транзакции
      return await this.prisma.$transaction(async (prisma) => {
        const song = await prisma.song.create({ data: songData });
        if (collaboratorIds && collaboratorIds.length > 0) {
          const collaboratorsData = await prisma.singer.findMany({
            where: { id: { in: collaboratorIds } },
            select: { id: true, nickName: true }
          });
          await prisma.songCollaborator.createMany({
            data: collaboratorsData.map(c => ({
              songId: song.id,
              singerId: c.id,
              singerName: c.nickName
            }))
          });
        }
        return prisma.song.findUnique({
          where: { id: song.id },
          include: { 
            Collaborators: true,
            Singer: { include: { User: true } },
            Album: true,
            Genre: true
          }
        })
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async uploadPhotoSong(
    songId: number,
    file: FileUpload,
  ): Promise<boolean> {
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`песня с id ${songId} не найден`)
    try {
      const photoPath = await saveSongPhotoUtils(file);
      await this.prisma.song.update({
        where: {id: songId},
        data: { photoPath },
      });
      return true;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async updateSong(
    songId: number,
    singerId: number,
    genreId: number,
    updateSongInput: UpdateSongInput,
    albumId?: number,
    file?: FileUpload,
    collaboratorIds?: number[]
  ): Promise<Song> {
    let album = null;
    let isSingle = false;
    let isMat = updateSongInput.isMat || false;
    let statusSong = updateSongInput.isMat || false;
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${songId} не найдена`);
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if (!singer) throw new NotFoundException(`Певец с id ${singerId} не найден`);
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) throw new NotFoundException(`Жанр с id ${genreId} не найден`);
    if (albumId) {
      album = await this.prisma.album.findUnique({ where: { id: albumId } });
      if (!album) throw new NotFoundException(`Альбом с id ${albumId} не найден`);
      isSingle = false;
    } else {
      isSingle = true;
    }
    // Проверка соавторов
    if (collaboratorIds && collaboratorIds.length > 0) {
      const collaborators = await this.prisma.singer.findMany({
        where: { id: { in: collaboratorIds } }
      });     
      if (collaborators.length !== collaboratorIds.length) {
        const foundIds = collaborators.map(c => c.id);
        const notFound = collaboratorIds.filter(id => !foundIds.includes(id));
        throw new NotFoundException(`Певцы с id ${notFound.join(', ')} не найдены`);
      }
    }
    const songPath = await saveSongFileUtils(file);
    const songData = {
      singerId,
      genreId,
      albumId: album ? album.id : null,
      isSingle,
      isMat,
      statusSong,
      songPath,
      ...updateSongInput,
    };
    try {
      return await this.prisma.$transaction(async (prisma) => {
        const updatedSong = await prisma.song.update({
          where: { id: songId },
          data: songData,
        });
        if (collaboratorIds) {
          // Удаляем старых соавторов
          await prisma.songCollaborator.deleteMany({
            where: { songId }
          });
          // Добавляем новых соавторов
          if (collaboratorIds.length > 0) {
            const collaboratorsData = await prisma.singer.findMany({
              where: { id: { in: collaboratorIds } },
              select: { id: true, nickName: true }
            });
            
            await prisma.songCollaborator.createMany({
              data: collaboratorsData.map(c => ({
                songId,
                singerId: c.id,
                singerName: c.nickName
              }))
            });
          }
        }       
        return prisma.song.findUnique({
          where: { id: song.id },
          include: { 
            Collaborators: true,
            Singer: { include: { User: true } },
            Album: true,
            Genre: true
          }
        })
      });
    } catch (error) {
      throw new Error(`Неизвестная ошибка при обновлении песни: ${error.message}`);
    }
  }

  async deleteSong(songId: number): Promise<Song> {
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${songId} не найдена`);
    try {
      return await this.prisma.song.delete({ where: { id: songId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async createSongStatus(songId: number): Promise<Song> {
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${songId} не найдена`);
    try {
      return await this.prisma.song.update({
        where: { id: songId },
        data: {
          statusSong: !song.statusSong
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async getSongDownloadUrl(songId: number): Promise<string> {
    const song = await this.prisma.song.findUnique({
      where: { id: songId },
      select: { songPath: true, fileExtension: true, titleSong: true }
    });
    if (!song || !song.songPath) {
      throw new NotFoundException(`Песня с id ${songId} не найдена`);
    }
    return `${song.songPath}`;
  }

  async addCollaborator(songId: number, singerId: number): Promise<Song> {
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${songId} не найдена`);
    
    const singer = await this.prisma.singer.findUnique({ 
      where: { id: singerId },
      select: { id: true, nickName: true }
    });
    if (!singer) throw new NotFoundException(`Певец с id ${singerId} не найден`);
    
    // Проверяем, не является ли певец уже соавтором
    const existingCollaborator = await this.prisma.songCollaborator.findFirst({
      where: { songId, singerId }
    });
    
    if (existingCollaborator) {
      throw new Error(`Певец с id ${singerId} уже является соавтором этой песни`);
    }
    
    try {
      await this.prisma.songCollaborator.create({
        data: {
          songId,
          singerId: singer.id,
          singerName: singer.nickName
        }
      });
      
      return this.prisma.song.findUnique({
        where: { id: songId },
        include: { Collaborators: true }
      });
    } catch (error) {
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  async removeCollaborator(songId: number, collaboratorId: number): Promise<Song> {
    const collaborator = await this.prisma.songCollaborator.findUnique({
      where: { id: collaboratorId }
    });
    
    if (!collaborator) {
      throw new NotFoundException(`Соавтор с id ${collaboratorId} не найден`);
    }
    
    if (collaborator.songId !== songId) {
      throw new Error(`Соавтор с id ${collaboratorId} не принадлежит песне с id ${songId}`);
    }
    
    try {
      await this.prisma.songCollaborator.delete({
        where: { id: collaboratorId }
      });
      
      return this.prisma.song.findUnique({
        where: { id: songId },
        include: { Collaborators: true }
      });
    } catch (error) {
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }
}