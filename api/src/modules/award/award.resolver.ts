// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с наградами
import { AwardService } from './award.service'
// Модели Prisma
import { Award } from './entities/award.entity'
// DTO для передачи данных при создании награды
// DTO для передачи данных при обновлении награды
// Работа с файлами в graphQL
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
// Guard для проверки ролей
// Роли пользователей

@Resolver(() => Award)
export class AwardResolver {
  constructor(private readonly awardService: AwardService) {}

  // Запрос для получения всех наград
  @Query(() => [Award], { name: 'findAllAwards' })
  async findAllAwards() {
    return this.awardService.findAllAwards();
  };

  // Запрос для получения награды по id
  @Query(() => Award, { name: 'findOneAward' })
  async findOneAward(@Args('id', { type: () => Int }) id: number) {
    return this.awardService.findOneAward(id);
  };

  // Мутация для создания языков
  @Mutation(() => String)
  async fetchMusicAwardsAndSave() {
    return this.awardService.fetchMusicAwardsAndSave();
  };
}
