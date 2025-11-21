// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с певцами и их странами
import { SingerCountryService } from './singer-country.service'
// Модели Prisma
import { SingerCountry } from './entities/singer-country.entity'
// DTO для передачи данных при создании связи певца и страны
import { CreateSingerCountryInput } from './dto/create-singer-country.input'
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
// Guard для проверки ролей
// Роли пользователей

@Resolver(() => SingerCountry)
export class SingerCountryResolver {
  constructor(private readonly singerCountryService: SingerCountryService) {}

  // Получить всех певцов со странами
  @Query(() => [SingerCountry], { name: 'findAllSingersCountries' })
  async findAllSingersCountries() {
    return this.singerCountryService.findAllSingersCountries();
  };

  // Получить певца с его странами по id
  @Query(() => SingerCountry, { name: 'findOneSingerCountry' })
  async findOneSingerCountry(@Args('singerCountryId', { type: () => Int }) singerCountryId: number) {
    const result = await this.singerCountryService.findOneSingerCountry(singerCountryId);
    if (!result) {
      throw new Error(`Связь певца и страны с id ${singerCountryId} не найдена`);
    }
    return result;
  }

  // Мутация для добавления певцу страны
  @Mutation(() => SingerCountry, { name: 'createSingerCountry' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin]))
  async createSingerCountry(@Args('createSingerCountryInput') createSingerCountryInput: CreateSingerCountryInput) {
    return this.singerCountryService.createSingerCountry(createSingerCountryInput);
  };

  // Удалить связь между певцом и страны
  @Mutation(() => SingerCountry, { name: 'deleteSingerCountry' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin]))
  async deleteSingerCountry(
    @Args('singerId', { type: () => Int }) singerId: number,
    @Args('countryId', { type: () => Int }) countryId: number
  ) {
    return this.singerCountryService.deleteSingerCountry(singerId, countryId);
  };
}
