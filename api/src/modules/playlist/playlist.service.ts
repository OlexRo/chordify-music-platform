// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при создании плейлиста
import { CreatePlaylistInput } from './dto/create-playlist.input'
// DTO для передачи данных при обновлении плейлиста
import { UpdatePlaylistInput } from './dto/update-playlist.input'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import { Playlist } from '@prisma/client'

@Injectable()
export class PlaylistService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех пользовательских плейлистов
  async findAllPlaylist(): Promise<Playlist[]> {
    try {
      return this.prisma.playlist.findMany({
        include: {
          User: { include: { Singer: true } },
          PlaylistSong: { include: {Song: {include: {Singer: true} }}}
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для вывода по id песни плейлиста
  async findPlaylist(
    playlistId: number
  ): Promise<Playlist> {
    const playlist = await this.prisma.playlist.findFirst({
      where: { id: playlistId },
      include: {
        User: {include: {Singer: true}}, 
        PlaylistSong: {include: {Song: {include: {Singer: true}}}}
      }
    });
    if (!playlist) throw new NotFoundException(`Плейлист с id ${playlistId} не найден`);
    try {
      return playlist;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  // Метод для создания плейлиста
  async createPlaylist(userId: number, createPlaylistInput: CreatePlaylistInput): Promise<Playlist> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if(!user) throw new NotFoundException(`Пользователь с id ${ userId } не найдена`);
    try {
      return this.prisma.playlist.create({ data: { ...createPlaylistInput } })
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для обновления плейлиста
  async updatePlaylist(
    playlistId: number,
    updatePlaylistInput: UpdatePlaylistInput
  ): Promise<Playlist> {
    const playlist = await this.prisma.playlist.findUnique({ where: { id: playlistId } });
    if (!playlist) throw new NotFoundException(`Плейлист с id ${ playlistId } не найдена`);
    try {
      return this.prisma.playlist.update({
        where: { id: playlistId },
        data: { ...updatePlaylistInput }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  };

  // Метод для удаления плейлиста
  async deletePlaylist(playlistId: number): Promise<Playlist> {
    const playlist = await this.prisma.playlist.findUnique({ where: { id: playlistId } });
    if (!playlist) throw new NotFoundException(`Плейлист с id ${ playlistId } не найден`);
    try {
      return this.prisma.playlist.delete({ where: { id: playlistId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
