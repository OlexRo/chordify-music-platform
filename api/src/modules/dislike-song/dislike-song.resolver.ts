// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы не понравившимся песнями
import { DislikeSongService } from './dislike-song.service'
// Модели Prisma
import { DislikeSong } from './entities/dislike-song.entity'
// DTO для передачи данных при добавлении песни в не нравится
import { CreateDislikeSongInput } from './dto/create-dislike-song.input'
// Использование Guard
import { UseGuards } from '@nestjs/common'
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard'

@Resolver(() => DislikeSong)
export class DislikeSongResolver {
  constructor(private readonly dislikeSongService: DislikeSongService) {}

  // Запрос для получения всех не понравившихся песен
  @Query(() => [DislikeSong])
  async findAllDislikeSongsGlobal(): Promise<DislikeSong[]> {
    return this.dislikeSongService.findAllDislikeSongsGlobal();
  };

  // Запрос для получения всех не понравившихся песен
  @Query(() => [DislikeSong])
  @UseGuards(JwtAuthGuard)
  async findAllDislikeSongs(
    @Args('userId', { type: () => Int }) userId: number
  ): Promise<DislikeSong[]> {
    return this.dislikeSongService.findAllDislikeSongs(userId);
  };

  // Мутация для добавления песен в не нравится
  @Mutation(() => DislikeSong, { name: 'createDislikeSong' })
  @UseGuards(JwtAuthGuard)
  async createDislikeSong(
    @Args('createDislikeSongInput') createDislikeSongInput: CreateDislikeSongInput,
  ): Promise<DislikeSong> {
    return this.dislikeSongService.createDislikeSong(createDislikeSongInput);
  };

  // Мутация для удаления песни из не нравится
  @Mutation(() => DislikeSong, { name: 'deleteDislikeSong' })
  @UseGuards(JwtAuthGuard)
  async deleteDislikeSong(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('songId', { type: () => Int }) songId: number,
  ): Promise<DislikeSong> {
    return this.dislikeSongService.deleteDislikeSong(
      userId,
      songId
    );
  };
}
