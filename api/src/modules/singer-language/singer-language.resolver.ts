// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с певцами и их языками
import { SingerLanguageService } from './singer-language.service'
// Модели Prisma
import { SingerLanguage } from './entities/singer-language.entity'
// DTO для передачи данных при создании связи певца и языка
import { CreateSingerLanguageInput } from './dto/create-singer-language.input'
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
// Guard для проверки ролей
// Роли пользователей

@Resolver(() => SingerLanguage)
export class SingerLanguageResolver {
  constructor(private readonly singerLanguageService: SingerLanguageService) {}

  // Получить всех певцов с наградами
  @Query(() => [SingerLanguage], { name: 'findAllSingersLanguages' })
  async findAllSingersLanguages() {
    return this.singerLanguageService.findAllSingersLanguages();
  };

  // Получить певца с его языками по id
  @Query(() => SingerLanguage, { name: 'findOneSingerLanguage' })
  async findOneSingerLanguage(@Args('singerLanguageId', { type: () => Int }) singerLanguageId: number) {
    return this.singerLanguageService.findOneSingerLanguage(singerLanguageId);
  };

  // Мутация для добавления певцу языка
  @Mutation(() => SingerLanguage, { name: 'createSingerLanguage' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin]))
  // @UseGuards(JwtAuthGuard)
  async createSingerLanguage(
    @Args('createSingerLanguageInput') createSingerLanguageInput: CreateSingerLanguageInput,
  ): Promise<SingerLanguage> {
    return this.singerLanguageService.createSingerLanguage(createSingerLanguageInput);
  };

  // Удалить связь между певцом и языком
  @Mutation(() => SingerLanguage, { name: 'deleteSingerLanguage' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin]))
  // @UseGuards(JwtAuthGuard)
  async deleteSingerLanguage(
    @Args('singerId', { type: () => Int }) singerId: number,
    @Args('languageId', { type: () => Int }) languageId: number,
  ) {
    return this.singerLanguageService.deleteSingerLanguage(singerId, languageId);
  };
}
