// Декоратор для создания сервиса
import {
  Injectable,
  NotFoundException
} from '@nestjs/common';
// DTO для передачи данных при создании связи певца и награды
import { CreateSingerAwardInput } from './dto/create-singer-award.input';
// Сервис для работы с Prisma
import { PrismaService } from '../../../prisma/prisma.service';
// Модели Prisma
import { SingerAward } from '@prisma/client';

@Injectable()
export class SingerAwardService {
  constructor(private readonly prisma: PrismaService) {}

  // Метод для вывода всех наград и певцов
  async findAllSingersAwards(): Promise<SingerAward[]> {
    try {
      return this.prisma.singerAward.findMany({
        include: {
          Singer: { include: { Album: { include: { Song: { include: { Genre: true } } } } } },
          Award: true
        }
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Получить певца по id с его наградами
  async findOneSingerAward(singerAwardId: number): Promise<SingerAward> {
    const singerAward = await this.prisma.singerAward.findUnique({
      where: { id: singerAwardId },
      include: {
        Singer: { include: { Album: { include: { Song: { include: { Genre: true } } } } } },
        Award: true
      }
    });
    if (!singerAward) {
      throw new NotFoundException(`Награда с id ${singerAwardId} не найдена`);
    }
    try {
      return singerAward;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для создания связи между певцом и наградой
  async createSingerAward(createSingerAwardServiceInput: CreateSingerAwardInput): Promise<SingerAward> {
    const { singerId, awardId } = createSingerAwardServiceInput;
    const singer = await this.prisma.singer.findUnique({ where: { id: singerId } });
    if(!singer) throw new NotFoundException(`Певец с id ${ singerId } не найден`);
    const award = await this.prisma.award.findUnique({ where: { id: awardId } });
    if(!award) throw new NotFoundException(`Награда с id ${ awardId } не найдена`);
    const existingSingerAward = await this.prisma.singerAward.findUnique({ where: { singerId, awardId } });
    if (existingSingerAward) throw new NotFoundException(`Награда с id ${ awardId } уже есть у певца с id ${ singerId }`);
    try {
      return this.prisma.singerAward.create({ data: { singerId, awardId } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };

  // Метод для удаления связи между певцом и наградой
  async deleteSingerAward(singerId: number, awardId: number): Promise<SingerAward> {
    const singerAward= await this.prisma.singerAward.findFirst({ where: { singerId, awardId }});
    if (!singerAward) throw new NotFoundException(`Награда с id ${ awardId } не найдена у певца с id ${ singerId }`);
    try {
      return this.prisma.singerAward.delete({ where: { id: singerAward.id } });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new Error(`Неизвестная ошибка: ${ error.message }`);
    }
  };
}
