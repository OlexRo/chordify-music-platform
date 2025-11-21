import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql'
import { FileUpload, GraphQLUpload } from 'graphql-upload-minimal'
import { CreateSongInput } from './dto/create-song.input'
import { UpdateSongInput } from './dto/update-song.input'
import { Song } from './entities/song.entity'
import { SongService } from './song.service'

@Resolver(() => Song)
export class SongResolver {
  constructor(private readonly songService: SongService) {}

  @Query(() => [Song], { name: 'songs' })
  async findAllSongs() {
    return await this.songService.findAllSongs();
  }

  @Query(() => [Song], { name: 'songsNew' })
  async findAllSongsNew() {
    return await this.songService.findAllSongsNew();
  }

  @Query(() => Song, { name: 'song' })
  async findOneSong(@Args('songId', { type: () => Int }) songId: number) {
    return await this.songService.findOneSong(songId);
  }

  @Query(() => [Song], { name: 'recommendedSongs' })
  async getRecommendedSongs(
    @Args('userId', { type: () => Int }) userId: number
  ): Promise<Song[]> {
    return this.songService.getRecommendedSongs(userId);
  }

  @Mutation(() => Song, { name: 'createSong' })
  async createSong(
    @Args('singerId', { type: () => Int }) singerId: number,
    @Args('genreId', { type: () => Int }) genreId: number,
    @Args('createSongInput') createSongInput: CreateSongInput,
    @Args('albumId', { type: () => Int, nullable: true }) albumId?: number,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload,
    @Args('collaboratorIds', { type: () => [Int], nullable: true }) collaboratorIds?: number[]
  ): Promise<Song> {
    return this.songService.createSong(
      singerId,
      genreId,
      createSongInput,
      albumId,
      file,
      collaboratorIds
    );
  }

  @Mutation(() => Boolean, { name: 'uploadPhotoSong' })
  async uploadPhotoSong(
    @Args('songId') songId: number,
    @Args('file', { type: () => GraphQLUpload }) file: FileUpload
  ): Promise<boolean> {
    return await this.songService.uploadPhotoSong(songId, file);
  }

  @Mutation(() => Song, { name: 'updateSong' })
  async updateSong(
    @Args('songId', { type: () => Int }) songId: number,
    @Args('singerId', { type: () => Int }) singerId: number,
    @Args('genreId', { type: () => Int }) genreId: number,
    @Args('updateSongInput') updateSongInput: UpdateSongInput,
    @Args('albumId', { type: () => Int, nullable: true }) albumId?: number,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload,
    @Args('collaboratorIds', { type: () => [Int], nullable: true }) collaboratorIds?: number[]
  ): Promise<Song> {
    return this.songService.updateSong(
      songId,
      singerId,
      genreId,
      updateSongInput,
      albumId,
      file,
      collaboratorIds
    );
  }

  @Mutation(() => Song, { name: 'deleteSong' })
  async deleteSong(@Args('songId', { type: () => Int }) songId: number) {
    return await this.songService.deleteSong(songId);
  }

  @Mutation(() => Song, { name: 'createSongStatus' })
  async createSongStatus(
    @Args('songId', { type: () => Int }) songId: number,
  ): Promise<Song> {
    return await this.songService.createSongStatus(songId);
  }

  @Query(() => String)
  async downloadSong(@Args('songId', { type: () => Int }) songId: number) {
    return this.songService.getSongDownloadUrl(songId);
  }

  @Mutation(() => Song, { name: 'addCollaborator' })
  async addCollaborator(
    @Args('songId', { type: () => Int }) songId: number,
    @Args('singerId', { type: () => Int }) singerId: number
  ): Promise<Song> {
    return this.songService.addCollaborator(songId, singerId);
  }

  @Mutation(() => Song, { name: 'removeCollaborator' })
  async removeCollaborator(
    @Args('songId', { type: () => Int }) songId: number,
    @Args('collaboratorId', { type: () => Int }) collaboratorId: number
  ): Promise<Song> {
    return this.songService.removeCollaborator(songId, collaboratorId);
  }
}