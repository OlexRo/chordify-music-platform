// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { SingerAwardService } from '../singer-award.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии связи певца и награды
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для SingerAwardService
describe('SingerAwardService', () => {
  // Переменная для хранения экземпляра SingerAwardService
  let service: SingerAwardService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка связей певцов и наград
  const mockSingerAwards = [
    {
      id: 1,
      singerId: 1,
      awardId: 1,
      Singer: {
        id: 1,
        name: 'Певец 1',
        Album: [
          {
            id: 1,
            titleAlbum: 'Альбом 1',
            Song: [
              {
                id: 1,
                titleSong: 'Песня 1',
                Genre: {
                  id: 1,
                  nameGenre: 'Жанр 1',
                },
              },
            ],
          },
        ],
      },
      Award: {
        id: 1,
        nameAward: 'Награда 1',
      },
    },
  ];

  // Мок-данные для одной связи певца и награды
  const mockSingerAward = {
    id: 1,
    singerId: 1,
    awardId: 1,
    Singer: {
      id: 1,
      name: 'Певец 1',
      Album: [
        {
          id: 1,
          titleAlbum: 'Альбом 1',
          Song: [
            {
              id: 1,
              titleSong: 'Песня 1',
              Genre: {
                id: 1,
                nameGenre: 'Жанр 1',
              },
            },
          ],
        },
      ],
    },
    Award: {
      id: 1,
      nameAward: 'Награда 1',
    },
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SingerAwardService,
        // Добавление SingerAwardService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            singerAward: {
              findMany: jest.fn(), // Мок метода findMany для связей певцов и наград
              findUnique: jest.fn(), // Мок метода findUnique для связей певцов и наград
              findFirst: jest.fn(), // Мок метода findFirst для связей певцов и наград
              create: jest.fn(), // Мок метода create для связей певцов и наград
              delete: jest.fn(), // Мок метода delete для связей певцов и наград
            },
            singer: {
              findUnique: jest.fn(), // Мок метода findUnique для певцов
            },
            award: {
              findUnique: jest.fn(), // Мок метода findUnique для наград
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля

    // Получение экземпляров сервисов из модуля
    service = module.get<SingerAwardService>(SingerAwardService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllSingersAwards
  describe('findAllSingersAwards', () => {
    // Тестирование, что метод findAllSingersAwards возвращает массив связей певцов и наград
    it('должен возвращать массив связей певцов и наград', async () => {
      jest.spyOn(prisma.singerAward, 'findMany').mockResolvedValue(mockSingerAwards as any);
      const result = await service.findAllSingersAwards();
      expect(result).toEqual(mockSingerAwards);
      expect(prisma.singerAward.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllSingersAwards выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singerAward, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllSingersAwards()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneSingerAward
  describe('findOneSingerAward', () => {
    // Тестирование, что метод findOneSingerAward возвращает связь певца и награды по id
    it('должен возвращать связь певца и награды по id', async () => {
      jest.spyOn(prisma.singerAward, 'findUnique').mockResolvedValue(mockSingerAward as any);
      const result = await service.findOneSingerAward(1);
      expect(result).toEqual(mockSingerAward);
      expect(prisma.singerAward.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          Singer: { include: { Album: { include: { Song: { include: { Genre: true } } } } } },
          Award: true,
        },
      });
    });
    // Тестирование, что метод findOneSingerAward выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(prisma.singerAward, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneSingerAward(1)).rejects.toThrow(
        new NotFoundException('Награда с id 1 не найдена'),
      );
    });
  });

  // Группа тестов для метода createSingerAward
  describe('createSingerAward', () => {
    // Тестирование, что метод createSingerAward создаёт связь певца и награды
    it('должен создавать связь певца и награды', async () => {
      const mockSinger = { id: 1 };
      const mockAward = { id: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(mockAward as any);
      jest.spyOn(prisma.singerAward, 'create').mockResolvedValue(mockSingerAward as any);
      const result = await service.createSingerAward({ singerId: 1, awardId: 1 });
      expect(result).toEqual(mockSingerAward);
      expect(prisma.singer.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.award.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.singerAward.create).toHaveBeenCalledWith({
        data: { singerId: 1, awardId: 1 },
      });
    });
    // Тестирование, что метод createSingerAward выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(service.createSingerAward({ singerId: 1, awardId: 1 })).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
    // Тестирование, что метод createSingerAward выбрасывает NotFoundException, если награда не найдена
    it('должен выбрасывать NotFoundException, если награда не найдена', async () => {
      const mockSinger = { id: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(null);
      await expect(service.createSingerAward({ singerId: 1, awardId: 1 })).rejects.toThrow(
        new NotFoundException('Награда с id 1 не найдена'),
      );
    });
    // Тестирование, что метод createSingerAward выбрасывает NotFoundException, если связь уже существует
    it('должен выбрасывать NotFoundException, если связь уже существует', async () => {
      const mockSinger = { id: 1 };
      const mockAward = { id: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(mockAward as any);
      jest.spyOn(prisma.singerAward, 'findUnique').mockResolvedValue(mockSingerAward as any);
      await expect(service.createSingerAward({ singerId: 1, awardId: 1 })).rejects.toThrow(
        new NotFoundException('Награда с id 1 уже есть у певца с id 1'),
      );
    });
  });

  // Группа тестов для метода deleteSingerAward
  describe('deleteSingerAward', () => {
    // Тестирование, что метод deleteSingerAward удаляет связь певца и награды
    it('должен удалять связь певца и награды', async () => {
      jest.spyOn(prisma.singerAward, 'findFirst').mockResolvedValue(mockSingerAward as any);
      jest.spyOn(prisma.singerAward, 'delete').mockResolvedValue(mockSingerAward as any);
      const result = await service.deleteSingerAward(1, 1);
      expect(result).toEqual(mockSingerAward);
      expect(prisma.singerAward.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteSingerAward выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(prisma.singerAward, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteSingerAward(1, 1)).rejects.toThrow(
        new NotFoundException('Награда с id 1 не найдена у певца с id 1'),
      );
    });
  });
});