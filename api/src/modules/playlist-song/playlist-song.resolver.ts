// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql';
// Сервис для работы с песнями в плейлисте
import { PlaylistSongService } from './playlist-song.service';
// Модели Prisma
import { PlaylistSong } from './entities/playlist-song.entity';
// DTO для передачи данных при добавлении песни в плейлист
import { CreatePlaylistSongInput } from './dto/create-playlist-song.input';
// Использование Guard
import { UseGuards } from '@nestjs/common';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard';

@Resolver(() => PlaylistSong)
export class PlaylistSongResolver {
  constructor(private readonly playlistSongService: PlaylistSongService) {}

  // Запрос на получение всех песен из плейлиста
  @Query(() => [PlaylistSong], { name: 'findPlaylistSongs' })
  // @UseGuards(JwtAuthGuard)
  async findPlaylistSongs(
    @Args('playlistId', { type: () => Int }) playlistId: number
  ): Promise<PlaylistSong[]> {
    return this.playlistSongService.findPlaylistSongs(playlistId);
  };

  // Мутация для добавления песен в плейлист
  @Mutation(() => PlaylistSong, { name: 'createPlaylistSong' })
  // @UseGuards(JwtAuthGuard)
  async createPlaylistSong(
    @Args('createPlaylistSongInput') createPlaylistSongInput: CreatePlaylistSongInput,
  ): Promise<PlaylistSong> {
    return this.playlistSongService.createPlaylistSong(createPlaylistSongInput);
  };

  // Мутация для удаления песни из плейлиста
  @Mutation(() => PlaylistSong, { name: 'deletePlaylistSong' })
  // @UseGuards(JwtAuthGuard)
  async deleteLikeSong(
    @Args('songId', { type: () => Int }) songId: number,
    @Args('playlistId', { type: () => Int }) playlistId: number,
  ): Promise<PlaylistSong> {
    return this.playlistSongService.deletePlaylistSong(
      songId,
      playlistId
    );
  };
}
