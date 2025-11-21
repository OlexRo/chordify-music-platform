// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Массив с языками
import { languages } from '../../common/const/languages'

@Injectable()
export class LanguageService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех языков
  async findAllLanguages() {
    try {
      return this.prisma.language.findMany({
        include: { SingerLanguage: true }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  }

  // Метод для вывода языка по id
  async findOneLanguage(languageId: number) {
    const language = await this.prisma.language.findUnique({ where: { id: languageId } });
    if (!language) throw new NotFoundException(`Язык с id ${ languageId } не найден`);
    try {
      return this.prisma.language.findUnique({ where: { id: languageId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для добавления языков
  async fetchLanguagesAndSave() {
    try {
      const existingLanguages = await this.prisma.language.findMany({ select: { titleLanguage: true } });
      const existingLanguageTitles = new Set(existingLanguages.map(l => l.titleLanguage));
      const languageTitles = Object.values(languages);
      for (const language of languageTitles) {
        if (!existingLanguageTitles.has(language)) {
          await this.prisma.language.upsert({
            where: { titleLanguage: language },
            update: { titleLanguage: language },
            create: { titleLanguage: language },
          });
        }
      }
      return 'Языки были успешно выбраны и сохранены.';
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}