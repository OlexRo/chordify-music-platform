// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common';
// DTO для передачи данных при создании связи певца и языка
import { CreateSingerLanguageInput } from './dto/create-singer-language.input';
// Модели Prisma
import { SingerLanguage } from '@prisma/client';
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class SingerLanguageService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех наград и языков
  async findAllSingersLanguages(): Promise<SingerLanguage[]> {
    try {
      return this.prisma.singerLanguage.findMany({
        include: {
          Singer: { include: { Album: { include: { Song: { include: { Genre: true } } } } } },
          Language: true
        }
      })
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Получить певца по id с его языками
  async findOneSingerLanguage(singerLanguageId: number): Promise<SingerLanguage> {
    const singerLanguage = await this.prisma.singerLanguage.findUnique({
      where: { id: singerLanguageId },
      include: {
        Singer: { include: { Album: { include: { Song: { include: { Genre: true } } } } } },
        Language: true
      }
    });
    if (!singerLanguage) throw new NotFoundException(`Язык с id ${ singerLanguageId } не найдена у певца`);
    try {
      return singerLanguage;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для создания связи между певцом и языком
  async createSingerLanguage(createSingerLanguageInput: CreateSingerLanguageInput): Promise<SingerLanguage> {
    const { singerId, languageId } = createSingerLanguageInput;
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if(!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    const language = await this.prisma.language.findUnique({ where: { id: languageId } });
    if(!language) throw new NotFoundException(`Язык с id ${ languageId } не найден`);
    const existingSingerLanguage = await this.prisma.singerLanguage.findUnique({ where: { singerId, languageId } });
    if (existingSingerLanguage) throw new NotFoundException(`Язык с id ${ languageId } уже есть у певца с id ${ singerId }`);
    try {
      return this.prisma.singerLanguage.create({ data: { singerId, languageId } })
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления связи между певцом и языком
  async deleteSingerLanguage(singerId: number, languageId: number): Promise<SingerLanguage> {
    const singerLanguage= await this.prisma.singerLanguage.findFirst({ where: { singerId, languageId } });
    if (!singerLanguage) throw new NotFoundException(`Язык с id ${ languageId } не найдена у певца с id ${ singerId }`);
    try {
      return this.prisma.singerLanguage.delete({ where: { id: singerLanguage.id } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
