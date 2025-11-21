// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы избранными песнями
import { LikeSongService } from './like-song.service'
// Модели Prisma
import { LikeSong } from './entities/like-song.entity'
// DTO для передачи данных при добавлении песни в избранное
import { CreateLikeSongInput } from './dto/create-like-song.input'
// Использование Guard
import { UseGuards } from '@nestjs/common'
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard'

@Resolver(() => LikeSong)
export class LikeSongResolver {
  constructor(private readonly likeSongService: LikeSongService) {}

  // Запрос на получение всех песен из избранного
  @Query(() => [LikeSong])
  async findAllLikeSongsGlobal  (): Promise<LikeSong[]> {
    return this.likeSongService.GetAllLikedSongsGlobal();
  };

  // Запрос на получение всех песен из избранного
  @Query(() => [LikeSong])
  // @UseGuards(JwtAuthGuard)
  async findAllLikeSongs(
    @Args('userId', { type: () => Int }) userId: number
  ): Promise<LikeSong[]> {
    return this.likeSongService.findAllLikeSongs(userId);
  };

  // Мутация для добавления песен в избранное
  @Mutation(() => LikeSong, { name: 'createLikeSong' })
  @UseGuards(JwtAuthGuard)
  async createLikeSong(
    @Args('createLikeSongInput') createLikeSingerInput: CreateLikeSongInput,
  ): Promise<LikeSong> {
    return this.likeSongService.createLikeSong(createLikeSingerInput);
  };

  // Мутация для удаления песни из избранного
  @Mutation(() => LikeSong, { name: 'deleteLikeSong' })
  // @UseGuards(JwtAuthGuard)
  async deleteLikeSong(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('songId', { type: () => Int }) songId: number,
  ): Promise<LikeSong> {
    return this.likeSongService.deleteLikeSong(
      userId,
      songId
    );
  };
}
