// Декоратор для создания сервиса
import {
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common'
// DTO для передачи данных при создании связи певца и страны
import { CreateSingerCountryInput } from './dto/create-singer-country.input'
// Модели Prisma
import { SingerCountry } from '@prisma/client'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'

@Injectable()
export class SingerCountryService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех стран и языков
  async findAllSingersCountries(): Promise<SingerCountry[]> {
    try {
      return this.prisma.singerCountry.findMany({
        include: {
          Singer: { include: { Album: { include: { Song: { include: { Genre: true } } } } } },
          Country: true,
        },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Получить певца по id с его странами
  async findOneSingerCountry(singerCountryId: number): Promise<SingerCountry> {
    const singerCountry = await this.prisma.singerCountry.findUnique({
      where: { id: singerCountryId },
      include: {
        Singer: { include: { Album: { include: { Song: { include: { Genre: true } } } } } },
        Country: true,
      },
    });
    if (!singerCountry) throw new NotFoundException(`SingerCountry with ID ${ singerCountryId } not found`);
    try {
      return singerCountry;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для создания связи между певцом и страной
  async createSingerCountry(createSingerCountryInput: CreateSingerCountryInput): Promise<SingerCountry> {
    const { singerId, countryId } = createSingerCountryInput;
    const [singer, country] = await Promise.all([
      this.prisma.singer.findUnique({ where: { id: singerId } }),
      this.prisma.country.findUnique({ where: { id: countryId } })
    ]);
    if (!singer) throw new NotFoundException(`Певец с ID ${singerId} не найден`);
    if (!country) throw new NotFoundException(`Страна с ID ${countryId} не найдена`);
    const existingRelation = await this.prisma.singerCountry.findFirst({
      where: { singerId, countryId}
    });
    if (existingRelation) throw new ConflictException(`Певец с ID ${singerId} уже связан со страной с ID ${countryId}`);
    try {
      return await this.prisma.singerCountry.create({ data: { singerId, countryId } });
    } catch (error) {
      if (error.code === 'P2002') throw new ConflictException('Дублирующая связь между певцом и страной');
      throw new Error(`Неизвестная ошибка: ${error.message}`);
    }
  }

  // Метод для удаления связи между певцом и страной
  async deleteSingerCountry(singerId: number, countryId: number): Promise<SingerCountry> {
    const singerCountry = await this.prisma.singerCountry.findFirst({ where: { singerId, countryId } });
    if (!singerCountry) throw new NotFoundException(`Связь между певцом с ID ${singerId} и страной с ID ${countryId} не найдена`);
    try {
      return this.prisma.singerCountry.delete({ where: { id: singerCountry.id } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
