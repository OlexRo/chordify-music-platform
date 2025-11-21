// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы избранными альбомами
import { LikeAlbumService } from './like-album.service'
// Модели Prisma
import { LikeAlbum } from './entities/like-album.entity'
// DTO для передачи данных при добавлении альбома в избранное
import { CreateLikeAlbumInput } from './dto/create-like-album.input'
// Использование Guard
import { UseGuards } from '@nestjs/common'
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard'

@Resolver(() => LikeAlbum)
export class LikeAlbumResolver {
  constructor(private readonly likeAlbumService: LikeAlbumService) {}

    // Запрос для получения всех избранных альбомов
    @Query(() => [LikeAlbum], { name: 'findAllLikeAlbumsGlobal' })
    async findAllLikeAlbumsGlobal(): Promise<LikeAlbum[]> {
      return this.likeAlbumService.findAllLikeAlbumsGlobal();
    };

  // Запрос для получения всех избранных альбомов
  @Query(() => [LikeAlbum], { name: 'findAllLikeAlbums' })
  @UseGuards(JwtAuthGuard)
  async findAllLikeAlbums(
    @Args('userId', { type: () => Int }) userId: number
  ): Promise<LikeAlbum[]> {
    return this.likeAlbumService.findAllLikeAlbums(userId);
  };

  // Мутация для добавления альбома в избранное
  @Mutation(() => LikeAlbum, { name: 'createLikeAlbum' })
  @UseGuards(JwtAuthGuard)
  async createLikeAlbum(
    @Args('createLikeAlbumInput') createLikeAlbumInput: CreateLikeAlbumInput,
  ): Promise<LikeAlbum> {
    return this.likeAlbumService.createLikeAlbum(createLikeAlbumInput);
  };

  // Мутация для удаления альбома из избранного
  @Mutation(() => LikeAlbum, { name: 'deleteLikeAlbum' })
  @UseGuards(JwtAuthGuard)
  async deleteLikeAlbum(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('albumId', { type: () => Int }) albumId: number,
  ): Promise<LikeAlbum> {
    return this.likeAlbumService.deleteLikeAlbum(
      userId,
      albumId
    );
  };
}
