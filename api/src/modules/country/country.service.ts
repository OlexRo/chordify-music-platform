// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Работа с запросами
import axios from 'axios'
// Функции перевода
import {
  countryMusicDescriptions,
  countryTranslations
} from '../../common/const/countryTranslations'

@Injectable()
export class CountryService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех стран
  async findAllCountries() {
    try {
      return this.prisma.country.findMany();
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для вывода страны по id
  async findOneCountry(countryId: number) {
    const country = await this.prisma.country.findUnique({ where: { id: countryId } });
    if(!country) throw new NotFoundException(`Страна с id ${ countryId } не найдена`);
    try {
      return this.prisma.country.findUnique({ where: { id: countryId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для добавления стран
  async fetchCountriesAndSave() {
    try {
      const response = await axios.get('https://restcountries.com/v3.1/all');
      const countries = response.data;
      const existingCountries = await this.prisma.country.findMany({ select: { titleCountry: true } });
      const existingCountryTitles = new Set(existingCountries.map(c => c.titleCountry));
      for (const country of countries) {
        const titleCountry = country.name.common;
        const codeCountry = country.cca2;
        const photoPath = country.flags.png;
        const translatedTitle = countryTranslations[titleCountry] || titleCountry;
        const musicDescription = countryMusicDescriptions[titleCountry] || 'Описание музыкальных традиций отсутствует.';
        if (!existingCountryTitles.has(translatedTitle)) {
          await this.prisma.country.upsert({
            where: { titleCountry },
            update: {
              titleCountry: translatedTitle,
              codeCountry,
              descriptionCountry: musicDescription,
              photoPath,
            },
            create: {
              titleCountry: translatedTitle,
              codeCountry,
              descriptionCountry: musicDescription,
              photoPath,
            },
          });
        }
      }
      return 'Страны были успешно выбраны и сохранены.';
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}