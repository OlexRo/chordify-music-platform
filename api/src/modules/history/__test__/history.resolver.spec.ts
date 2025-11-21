// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { HistoryResolver } from '../history.resolver';
// Сервис для работы с историей
import { HistoryService } from '../history.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для HistoryResolver
describe('HistoryResolver', () => {

  // Переменная для экземпляра HistoryResolver
  let resolver: HistoryResolver;
  // Переменная для экземпляра HistoryService
  let service: HistoryService;

  // Мок-данные для списка записей истории
  const mockHistory = [
    {
      id: 1,
      userId: 1,
      songId: 1,
      flag: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Мок-данные для одной записи истории
  const mockHistoryItem = {
    id: 1,
    userId: 1,
    songId: 1,
    flag: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление HistoryResolver в провайдеры
        HistoryResolver,
        // Замена HistoryService на мок-сервис
        HistoryService,
        {
          provide: PrismaService,
          useValue: {
            history: {
              findMany: jest.fn(), // Мок метода findMany для истории
              findUnique: jest.fn(), // Мок метода findUnique для истории
              create: jest.fn(), // Мок метода create для истории
              delete: jest.fn(), // Мок метода delete для истории
            },
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<HistoryResolver>(HistoryResolver);
    service = module.get<HistoryService>(HistoryService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllHistory
  describe('findAllHistory', () => {
    // Тестирование, что метод findAllHistory возвращает список записей истории
    it('должен возвращать список записей истории', async () => {
      // Мокаем вызов метода findAllHistory
      jest.spyOn(service, 'findAllHistory').mockResolvedValue(mockHistory);
      const result = await resolver.findAllHistory(1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockHistory);
    });
    // Тестирование, что метод findAllHistory выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllHistory').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllHistory(1)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода createHistory
  describe('createHistory', () => {
    // Тестирование, что метод createHistory успешно создаёт запись в истории
    it('должен создавать запись в истории', async () => {
      const mockCreateHistoryInput = {
        userId: 1,
        songId: 1,
        updatedAt: new Date(),
      };
      jest.spyOn(service, 'createHistory').mockResolvedValue(mockHistoryItem);
      const result = await resolver.createHistory(mockCreateHistoryInput);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockHistoryItem);
    });
    // Тестирование, что метод createHistory выбрасывает ошибку при неудачном создании записи
    it('должен выбрасывать ошибку при неудачном создании записи', async () => {
      jest.spyOn(service, 'createHistory').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.createHistory({
        userId: 1,
        songId: 1,
        updatedAt: new Date(),
      })).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода deleteHistory
  describe('deleteHistory', () => {
    // Тестирование, что метод deleteHistory успешно удаляет запись из истории
    it('должен удалять запись из истории', async () => {
      jest.spyOn(service, 'deleteHistory').mockResolvedValue(mockHistoryItem);
      const result = await resolver.deleteHistory(1, 1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockHistoryItem);
    });
    // Тестирование, что метод deleteHistory выбрасывает NotFoundException при удалении несуществующей записи
    it('должен выбрасывать NotFoundException при удалении несуществующей записи', async () => {
      jest.spyOn(service, 'deleteHistory').mockRejectedValue(
        new NotFoundException('Запись с userId 1 и songId 1 не найдена')
      );
      await expect(resolver.deleteHistory(1, 1)).rejects.toThrow(
        new NotFoundException('Запись с userId 1 и songId 1 не найдена')
      );
    });
  });
});