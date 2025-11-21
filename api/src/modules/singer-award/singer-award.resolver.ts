// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с певцами и их наградами
import { SingerAwardService } from './singer-award.service'
// Модели Prisma
import { SingerAward } from './entities/singer-award.entity'
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
// DTO для передачи данных при создании связи певца и награды
import { CreateSingerAwardInput } from './dto/create-singer-award.input'
// Guard для проверки ролей
// Роли пользователей

@Resolver(() => SingerAward)
export class SingerAwardResolver {
  constructor(private readonly singerAwardService: SingerAwardService) {}

  // Получить всех певцов с наградами
  @Query(() => [SingerAward], { name: 'findAllSingersAwards' })
  async findAllSingersAwards() {
    return this.singerAwardService.findAllSingersAwards();
  };

  // Получить певца с его наградами по id
  @Query(() => SingerAward, { name: 'findOneSingerAward' })
  async findOneSingerAward(@Args('singerAwardId', { type: () => Int }) singerAwardId: number) {
    return this.singerAwardService.findOneSingerAward(singerAwardId);
  };

  // Мутация для добавления певцу награды
  @Mutation(() => SingerAward, { name: 'createSingerAward' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin]))
  // @UseGuards(JwtAuthGuard)
  async createSingerAward(
    @Args('createSingerAwardServiceInput') createSingerAwardServiceInput: CreateSingerAwardInput,
  ): Promise<SingerAward> {
    return this.singerAwardService.createSingerAward(createSingerAwardServiceInput);
  };

  // Удалить связь между певцом и наградой
  @Mutation(() => SingerAward, { name: 'deleteSingerAward' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin]))
  // @UseGuards(JwtAuthGuard)
  async deleteSingerAward(
    @Args('singerId', { type: () => Int }) singerId: number,
    @Args('awardId', { type: () => Int }) awardId: number,
  ) {
    return this.singerAwardService.deleteSingerAward(singerId, awardId);
  };
}
