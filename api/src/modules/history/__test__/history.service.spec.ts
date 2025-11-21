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
import { HistoryService } from '../history.service';

// Описание группы тестов для HistoryService
describe('HistoryService', () => {

  // Переменная для хранения экземпляра HistoryService
  let service: HistoryService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для истории
  const mockHistory = [
    {
      id: 1,
      userId: 1,
      songId: 1,
      flag: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      Song: {
        id: 1,
        titleSong: 'Song 1',
        Album: { id: 1, titleAlbum: 'Album 1' },
        Singer: { id: 1, name: 'Singer 1' },
        Genre: { id: 1, titleGenre: 'Genre 1' },
      },
    },
  ];

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HistoryService,
        {
          provide: PrismaService,
          useValue: {
            history: {
              findMany: jest.fn(), // Мок метода findMany для истории
              findFirst: jest.fn(), // Мок метода findFirst для истории
              findUnique: jest.fn(), // Мок метода findUnique для истории
              create: jest.fn(), // Мок метода create для истории
              update: jest.fn(), // Мок метода update для истории
              delete: jest.fn(), // Мок метода delete для истории
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
            song: {
              findUnique: jest.fn(), // Мок метода findUnique для песен
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<HistoryService>(HistoryService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис истории определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllHistory
  describe('findAllHistory', () => {

    // Тестирование, что метод findAllHistory возвращает массив истории для пользователя
    it('должен возвращать массив истории для пользователя', async () => {
      jest.spyOn(prisma.history, 'findMany').mockResolvedValue(mockHistory as any);
      const result = await service.findAllHistory(1);
      expect(result).toEqual(mockHistory);
      expect(prisma.history.findMany).toHaveBeenCalledWith({
        where: { userId: 1, flag: true },
        include: {
          Song: {
            include: {
              Album: true,
              Singer: true,
              Genre: true,
            },
          },
        },
      });
    });

    // Тестирование, что метод findAllHistory выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.history, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllHistory(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода createHistory
  describe('createHistory', () => {
    // Мок-данные для создания записи в истории
    const createHistoryInput = {
      userId: 1,
      songId: 1,
      updatedAt: new Date(), // Добавляем обязательное поле
    };
    // Тестирование, что метод createHistory создаёт новую запись в истории
    it('должен создавать новую запись в истории', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.history, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.history, 'create').mockResolvedValue(mockHistory[0] as any);
      const result = await service.createHistory(createHistoryInput);
      expect(result).toEqual(mockHistory[0]);
      expect(prisma.history.create).toHaveBeenCalledWith({
        data: { userId: 1, songId: 1 },
      });
    });
    // Тестирование, что метод createHistory обновляет существующую запись в истории
    it('должен обновлять существующую запись в истории', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.history, 'findFirst').mockResolvedValue(mockHistory[0] as any);
      jest.spyOn(prisma.history, 'update').mockResolvedValue(mockHistory[0] as any);
      const result = await service.createHistory(createHistoryInput);
      expect(result).toEqual(mockHistory[0]);
      expect(prisma.history.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { updatedAt: expect.any(Date) },
      });
    });
    // Тестирование, что метод createHistory выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createHistory(createHistoryInput)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
    // Тестирование, что метод createHistory выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.createHistory(createHistoryInput)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена'),
      );
    });
  });

  // Группа тестов для метода deleteHistory
  describe('deleteHistory', () => {
    // Тестирование, что метод deleteHistory удаляет запись из истории
    it('должен удалять запись из истории', async () => {
      jest.spyOn(prisma.history, 'findFirst').mockResolvedValue(mockHistory[0] as any);
      jest.spyOn(prisma.history, 'delete').mockResolvedValue(mockHistory[0] as any);
      const result = await service.deleteHistory(1, 1);
      expect(result).toEqual(mockHistory[0]);
      expect(prisma.history.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteHistory выбрасывает NotFoundException, если запись в истории не найдена
    it('должен выбрасывать NotFoundException, если запись в истории не найдена', async () => {
      jest.spyOn(prisma.history, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteHistory(1, 1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена в истории у пользователя с id 1'),
      );
    });
  });
});