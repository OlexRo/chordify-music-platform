// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с альбомами
import { AlbumService } from './album.service'
// Модели Prisma
import { Album } from './entities/album.entity'
// DTO для передачи данных при создании альбома
import { CreateAlbumInput } from './dto/create-album.input'
// DTO для передачи данных при обновлении альбома
import { UpdateAlbumInput } from './dto/update-album.input'
// Работа с файлами в graphQL
import {
  FileUpload,
  GraphQLUpload
} from 'graphql-upload-minimal'
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
// Guard для проверки ролей
// Роли пользователей

@Resolver(() => Album)
export class AlbumResolver {
  constructor(private readonly albumService: AlbumService) {}

  // Запрос на получение всех альбомов
  @Query(() => [Album], { name: 'albums' })
  async findAllAlbums() {
    return await this.albumService.findAllAlbums();
  };

  // Запрос на получение одного альбома
  @Query(() => Album, { name: 'album' })
  async findOneAlbum(@Args('albumId', { type: () => Int }) albumId: number) {
    return await this.albumService.findOneAlbum(albumId);
  };

  @Query(() => [Album], { name: 'recommendedAlbums' })
  // @UseGuards(JwtAuthGuard)
  async getRecommendedAlbums(@Args('userId', { type: () => Int }) userId: number) {
    return this.albumService.getRecommendedAlbums(userId);
  }

  // Мутация на создание нового альбома
  @Mutation(() => Album, { name: 'createAlbum' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.singer, UserRole.admin, UserRole.superAdmin]))
  async createAlbum(
    @Args('singerId', { type: () => Int }) singerId: number,
    @Args('createAlbumInput') createAlbumInput: CreateAlbumInput,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload
  ): Promise<Album> {
    return this.albumService.createAlbum(
      singerId,
      createAlbumInput,
      file
    );
  };

  // Мутация на обновление альбома
  @Mutation(() => Album, { name: 'updateAlbum' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.singer, UserRole.admin, UserRole.superAdmin]))
  async updateAlbum(
    @Args('albumId', { type: () => Int }) albumId: number,
    @Args('updateAlbumInput') updateAlbumInput: UpdateAlbumInput,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload
  ): Promise<Album> {
    return this.albumService.updateAlbum(
      albumId,
      updateAlbumInput,
      file
    );
  };

  // Мутация на удаление альбома
  @Mutation(() => Album, { name: 'deleteAlbum' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.singer, UserRole.admin, UserRole.superAdmin]))
  async deleteAlbum(@Args('albumId', { type: () => Int }) albumId: number) {
    return await this.albumService.deleteAlbum(albumId);
  };

  // Мутация на изменение статуса альбома
  @Mutation(() => Album, { name: 'createAlbumStatus' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin, UserRole.superAdmin]))
  async createAlbumStatus(
    @Args('albumId', { type: () => Int }) albumId: number,
  ): Promise<Album> {
    return await this.albumService.createAlbumStatus(albumId);
  };
}
