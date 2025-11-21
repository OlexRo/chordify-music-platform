// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы избранными певцами
import { LikeSingerService } from './like-singer.service'
// Модели Prisma
import { LikeSinger } from './entities/like-singer.entity'
// DTO для передачи данных при добавлении певца в избранное
import { CreateLikeSingerInput } from './dto/create-like-singer.input'
// Использование Guard
import { UseGuards } from '@nestjs/common'
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard'

@Resolver(() => LikeSinger)
export class LikeSingerResolver {
  constructor(private readonly likeSingerService: LikeSingerService) {}

  // Запрос для получения всех избранных альбомов
  @Query(() => [LikeSinger])
  async findUserAllSingers(): Promise<LikeSinger[]> {
    return this.likeSingerService.findUserAllSingers();
  };

  // Запрос для получения всех избранных альбомов
  @Query(() => [LikeSinger])
  // @UseGuards(JwtAuthGuard)
  async findAllLikeSingers(
    @Args('userId', { type: () => Int }) userId: number
  ): Promise<LikeSinger[]> {
    return this.likeSingerService.findAllLikeSingers(userId);
  };

  // Мутация для добавления альбома в избранное
  @Mutation(() => LikeSinger)
  @UseGuards(JwtAuthGuard)
  async createLikeSinger(
    @Args('createLikeSingerInput') createLikeSingerInput: CreateLikeSingerInput,
  ): Promise<LikeSinger> {
    return this.likeSingerService.createLikeSinger(createLikeSingerInput);
  };

  // Мутация для удаления альбома из избранного
  @Mutation(() => LikeSinger)
  @UseGuards(JwtAuthGuard)
  async deleteLikeSinger(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('singerId', { type: () => Int }) singerId: number,
  ): Promise<LikeSinger> {
    return this.likeSingerService.deleteLikeSinger(
      userId,
      singerId
    );
  };
}
