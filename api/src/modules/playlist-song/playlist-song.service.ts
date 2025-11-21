// Декоратор для создания сервиса
import {
  BadRequestException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
// DTO для передачи данных при добавлении песни в плейлист
import { CreatePlaylistSongInput } from './dto/create-playlist-song.input';
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service';
// Модели Prisma
import { PlaylistSong } from '@prisma/client';

@Injectable()
export class PlaylistSongService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех песен из плейлиста
  async findPlaylistSongs(playlistId: number): Promise<PlaylistSong[]> {
    try {
      return this.prisma.playlistSong.findMany({
        where: { id: playlistId },
        include: { Song: true }
      })
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для добавления песни в плейлист
  async createPlaylistSong(createPlaylistSongInput: CreatePlaylistSongInput): Promise<PlaylistSong> {
    const { songId, playlistId } = createPlaylistSongInput;
    // Проверяем существование песни
    const song = await this.prisma.song.findUnique({ where: { id: songId } });
    if (!song) throw new NotFoundException(`Песня с id ${songId} не найдена`);
    // Проверяем существование плейлиста
    const playlist = await this.prisma.playlist.findUnique({ where: { id: playlistId } });
    if (!playlist) throw new NotFoundException(`Плейлист с id ${playlistId} не найден`);
    // Проверка на дубликат
    const existing = await this.prisma.playlistSong.findFirst({
      where: {
        songId,
        playlistId,
      },
    });
    if (existing) {
      throw new BadRequestException(`Песня уже добавлена в этот плейлист`);
    }
    // Добавление новой записи
    try {
      return await this.prisma.playlistSong.create({
        data: { songId, playlistId },
      });
    } catch (error) {
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }
  
  
  // Метод для удаления песни из плейлиста
  async deletePlaylistSong(songId: number, playlistId: number): Promise<PlaylistSong> {
    const playlistSong = await this.prisma.playlistSong.findFirst({ where: { songId, playlistId } });
    if (!playlistSong) throw new NotFoundException(`Песня с id ${ songId } не найдена в плейлисте с id ${ playlistId }`);
    try {
      return this.prisma.playlistSong.delete({ where: { id: playlistSong.id } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
