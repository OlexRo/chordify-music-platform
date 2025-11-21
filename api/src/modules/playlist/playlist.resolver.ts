import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CreatePlaylistInput } from './dto/create-playlist.input'
import { UpdatePlaylistInput } from './dto/update-playlist.input'
import { Playlist } from './entities/playlist.entity'
import { PlaylistService } from './playlist.service'

@Resolver(() => Playlist)
export class PlaylistResolver {
  constructor(private readonly playlistService: PlaylistService) {}

  // Запрос для получения всех плейлистов
  @Query(() => [Playlist], { name: 'findAllPlaylist' })
  async findAllPlaylist() {
    return this.playlistService.findAllPlaylist();
  }

  // Запрос для получения плейлиста по ID
  @Query(() => Playlist, { name: 'findPlaylist' })
  async findPlaylist(
    @Args('playlistId', { type: () => Int }) playlistId: number,
  ) {
    return this.playlistService.findPlaylist(playlistId);
  };

  // Мутация для создания плейлиста
  @Mutation(() => Playlist, { name: 'createPlaylist' })
  async createPlaylist(
    @Args('userId') userId: number,
    @Args('createPlaylistInput') createPlaylistInput: CreatePlaylistInput,
  ) {
    return this.playlistService.createPlaylist(userId, createPlaylistInput);
  };

  // Мутация на обновление плейлиста
  @Mutation(() => Playlist, { name: 'updatePlaylist' })
  async updatePlaylist(
    @Args('playlistId', { type: () => Int }) playlistId: number,
    @Args('updatePlaylistInput') updatePlaylistInput: UpdatePlaylistInput,
  ) {
    return this.playlistService.updatePlaylist(
      playlistId,
      updatePlaylistInput,
    );
  };

  @Mutation(() => Playlist, { name: 'deletePlaylist' })
  async deletePlaylist(
    @Args('playlistId', { type: () => Int }) playlistId: number,
  ) {
    return this.playlistService.deletePlaylist(playlistId);
  };
}
