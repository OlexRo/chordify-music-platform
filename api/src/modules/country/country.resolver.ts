// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы со странами
import { CountryService } from './country.service'
// Модели Prisma
import { Country } from './entities/country.entity'
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов

@Resolver(() => Country)
export class CountryResolver {
  constructor(private readonly countryService: CountryService) {}

  // Запрос на вывод всех стран
  @Query(() => [Country], { name: 'countries' })
  // @UseGuards(JwtAuthGuard)
  async findAllCountries() {
    return this.countryService.findAllCountries();
  };

  // Запрос на вывод страны по id
  @Query(() => Country, { name: 'country' })
  // @UseGuards(JwtAuthGuard)
  async findOneCountry(@Args('id', { type: () => Int }) id: number) {
    return this.countryService.findOneCountry(id);
  };

  // Мутация для создания стран
  @Mutation(() => String)
  // @UseGuards(JwtAuthGuard)
  async fetchCountries() {
    return this.countryService.fetchCountriesAndSave();
  };
}
