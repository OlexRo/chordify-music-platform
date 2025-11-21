// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common'
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service'
// Модели Prisma
import { Award } from '@prisma/client'
// Работа с файлами в graphQL
// DTO для передачи данных при создании награды
// DTO для передачи данных при обновлении награды
// Функция для загрузки фото награды
import { musicAwards } from 'src/common/const/musicAwards'

@Injectable()
export class AwardService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех наград
  async findAllAwards(): Promise<Award[]> {
    try {
      return this.prisma.award.findMany();
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для вывода награды по id
  async findOneAward(awardId: number): Promise<Award> {
    const award = await this.prisma.award.findUnique({ where: { id: awardId } });
    if (!award) throw new NotFoundException(`Награда с id ${ awardId } не найдена`);
    try {
      return this.prisma.award.findUnique({ where: { id: awardId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для добавления музыкальных наград
  async fetchMusicAwardsAndSave() {
    try {
      const existingAwards = await this.prisma.award.findMany({ select: { titleAward: true } });
      const existingAwardTitles = new Set(existingAwards.map(a => a.titleAward));
      const awardTitles = Object.values(musicAwards);
      for (const award of awardTitles) {
        if (!existingAwardTitles.has(award)) {
          await this.prisma.award.upsert({
            where: { titleAward: award },
            update: { titleAward: award },
            create: { titleAward: award },
          });
        }
      }
      return 'Музыкальные награды были успешно добавлены.';
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Ошибка при добавлении наград: ${error.message}`);
    }
  }
}
