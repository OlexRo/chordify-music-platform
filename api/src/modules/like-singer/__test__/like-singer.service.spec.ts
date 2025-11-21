// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Исключение, которое выбрасывается при отсутствии альбома
import { NotFoundException } from '@nestjs/common';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Сервис, который будет тестироваться
import { LikeSingerService } from '../like-singer.service';

// Описание группы тестов для LikeSingerService
describe('LikeSingerService', () => {
  // Переменная для хранения экземпляра LikeSingerService
  let service: LikeSingerService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для избранных певцов
  const mockLikeSingers = [
    {
      id: 1,
      userId: 1,
      singerId: 1,
      flag: true,
      Singer: {
        id: 1,
        name: 'Певец 1',
        User: { id: 1, name: 'Пользователь 1' },
        Album: [
          {
            id: 1,
            titleAlbum: 'Альбом 1',
            Song: [{ id: 1, titleSong: 'Песня 1', Genre: { id: 1, name: 'Жанр 1' } }],
          },
        ],
      },
    },
  ];

  // Мок-данные для одного избранного певца
  const mockLikeSinger = {
    id: 1,
    userId: 1,
    singerId: 1,
    flag: true,
  };

  // Мок-данные для пользователя
  const mockUser = {
    id: 1,
    name: 'Пользователь 1',
  };

  // Мок-данные для певца
  const mockSinger = {
    id: 1,
    name: 'Певец 1',
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikeSingerService,
        {
          provide: PrismaService,
          useValue: {
            likeSinger: {
              findMany: jest.fn(), // Мок метода findMany для избранных певцов
              findFirst: jest.fn(), // Мок метода findFirst для избранных певцов
              create: jest.fn(), // Мок метода create для избранных певцов
              delete: jest.fn(), // Мок метода delete для избранных певцов
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
            singer: {
              findUnique: jest.fn(), // Мок метода findUnique для певцов
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля

    // Получение экземпляров сервисов из модуля
    service = module.get<LikeSingerService>(LikeSingerService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllLikeSingers
  describe('findAllLikeSingers', () => {
    // Тестирование, что метод findAllLikeSingers возвращает массив избранных певцов
    it('должен возвращать массив избранных певцов', async () => {
      jest.spyOn(prisma.likeSinger, 'findMany').mockResolvedValue(mockLikeSingers as any);
      const result = await service.findAllLikeSingers(1);
      expect(result).toEqual(mockLikeSingers);
      expect(prisma.likeSinger.findMany).toHaveBeenCalledWith({
        where: { userId: 1, flag: true },
        include: {
          Singer: {
            include: {
              User: true,
              Album: { include: { Song: { include: { Genre: true } } } },
            },
          },
        },
      });
    });

    // Тестирование, что метод findAllLikeSingers выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.likeSinger, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllLikeSingers(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода createLikeSinger
  describe('createLikeSinger', () => {
    // Тестирование, что метод createLikeSinger создаёт запись о добавлении певца в избранное
    it('должен создавать запись о добавлении певца в избранное', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.likeSinger, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.likeSinger, 'create').mockResolvedValue(mockLikeSinger as any);
      const createLikeSingerInput = { userId: 1, singerId: 1 };
      const result = await service.createLikeSinger(createLikeSingerInput);
      expect(result).toEqual(mockLikeSinger);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.singer.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.likeSinger.findFirst).toHaveBeenCalledWith({ where: { userId: 1, singerId: 1 } });
      expect(prisma.likeSinger.create).toHaveBeenCalledWith({ data: { userId: 1, singerId: 1 } });
    });
    // Тестирование, что метод createLikeSinger выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      const createLikeSingerInput = { userId: 1, singerId: 1 };
      await expect(service.createLikeSinger(createLikeSingerInput)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
    // Тестирование, что метод createLikeSinger выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      const createLikeSingerInput = { userId: 1, singerId: 1 };
      await expect(service.createLikeSinger(createLikeSingerInput)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
    // Тестирование, что метод createLikeSinger выбрасывает NotFoundException, если певец уже в избранном
    it('должен выбрасывать NotFoundException, если певец уже в избранном', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.likeSinger, 'findFirst').mockResolvedValue(mockLikeSinger as any);
      const createLikeSingerInput = { userId: 1, singerId: 1 };
      await expect(service.createLikeSinger(createLikeSingerInput)).rejects.toThrow(
        new NotFoundException('Певец с id 1 уже добавлен в избранное у пользователя с id 1'),
      );
    });
  });

  // Группа тестов для метода deleteLikeSinger
  describe('deleteLikeSinger', () => {
    // Тестирование, что метод deleteLikeSinger удаляет запись о певце из избранного
    it('должен удалять запись о певце из избранного', async () => {
      jest.spyOn(prisma.likeSinger, 'findFirst').mockResolvedValue(mockLikeSinger as any);
      jest.spyOn(prisma.likeSinger, 'delete').mockResolvedValue(mockLikeSinger as any);
      const result = await service.deleteLikeSinger(1, 1);
      expect(result).toEqual(mockLikeSinger);
      expect(prisma.likeSinger.findFirst).toHaveBeenCalledWith({ where: { userId: 1, singerId: 1 } });
      expect(prisma.likeSinger.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteLikeSinger выбрасывает NotFoundException, если запись не найдена
    it('должен выбрасывать NotFoundException, если запись не найдена', async () => {
      jest.spyOn(prisma.likeSinger, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteLikeSinger(1, 1)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден в избранном пользователя с id 1'),
      );
    });
  });
});