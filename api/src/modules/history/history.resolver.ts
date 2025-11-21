// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql';
// Сервис для работы с песнями в истории
import { HistoryService } from './history.service';
// Модели Prisma
import { History } from './entities/history.entity';
// DTO для передачи данных при добавлении песни в избранное
import { CreateHistoryInput } from './dto/create-history.input';
// Использование Guard
import { UseGuards } from '@nestjs/common';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard';

@Resolver(() => History)
export class HistoryResolver {
  constructor(private readonly historyService: HistoryService) {}

  // Запрос для получения всех песен из истории
  @Query(() => [History])
  @UseGuards(JwtAuthGuard)
  async findAllHistory(
    @Args('userId', { type: () => Int }) userId: number
  ): Promise<History[]> {
    return this.historyService.findAllHistory(userId);
  };

  // Мутация для добавления песен в историю
  @Mutation(() => History)
  // @UseGuards(JwtAuthGuard)
  async createHistory(
    @Args('createHistoryInput') createHistoryInput: CreateHistoryInput,
  ): Promise<History> {
    return this.historyService.createHistory(createHistoryInput);
  };

  // Мутация для удаления песни из истории
  @Mutation(() => History)
  @UseGuards(JwtAuthGuard)
  async deleteHistory(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('songId', { type: () => Int }) songId: number,
  ): Promise<History> {
    return this.historyService.deleteHistory(
      userId,
      songId
    );
  };

}
