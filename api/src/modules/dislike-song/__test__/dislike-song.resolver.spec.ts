// Импорт необходимых модулей для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { DislikeSongResolver } from '../dislike-song.resolver';
// Сервис, который содержит бизнес-логику
import { DislikeSongService } from '../dislike-song.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';

// Описание тестов для DislikeSongResolver
describe('DislikeSongResolver', () => {

  // Переменная для экземпляра DislikeSongResolver
  let resolver: DislikeSongResolver;
  // Переменная для экземпляра DislikeSongService
  let service: DislikeSongService;

  // Мок-данные для списка не понравившихся песен
  const mockDislikeSongs = [
    {
      id: 1,
      userId: 1,
      songId: 1,
      flag: true, // Флаг, указывающий, что песня не понравилась
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Мок-данные для одной не понравившейся песни
  const mockDislikeSong = {
    id: 1,
    userId: 1,
    songId: 1,
    flag: true, // Флаг, указывающий, что песня не понравилась
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление DislikeSongResolver в провайдеры
        DislikeSongResolver,
        // Замена DislikeSongService на мок-сервис
        DislikeSongService,
        {
          provide: PrismaService,
          useValue: {
            dislikeSong: {
              findMany: jest.fn(), // Мок метода findMany для не понравившихся песен
              findUnique: jest.fn(), // Мок метода findUnique для не понравившихся песен
              create: jest.fn(), // Мок метода create для не понравившихся песен
              delete: jest.fn(), // Мок метода delete для не понравившихся песен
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
    resolver = module.get<DislikeSongResolver>(DislikeSongResolver);
    service = module.get<DislikeSongService>(DislikeSongService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllDislikeSongs
  describe('findAllDislikeSongs', () => {
    // Тестирование, что метод findAllDislikeSongs возвращает список не понравившихся песен
    it('должен возвращать список не понравившихся песен', async () => {
      // Мокаем вызов метода findAllDislikeSongs
      jest.spyOn(service, 'findAllDislikeSongs').mockResolvedValue(mockDislikeSongs);
      const result = await resolver.findAllDislikeSongs(1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockDislikeSongs);
    });

    // Тестирование, что метод findAllDislikeSongs выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllDislikeSongs').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllDislikeSongs(1)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода createDislikeSong
  describe('createDislikeSong', () => {
    // Тестирование, что метод createDislikeSong создаёт запись о не понравившейся песне
    it('должен создавать запись о не понравившейся песне', async () => {
      const mockCreateDislikeSongInput = {
        userId: 1,
        songId: 1,
      };
      // Мокаем вызов метода createDislikeSong
      jest.spyOn(service, 'createDislikeSong').mockResolvedValue(mockDislikeSong);
      const result = await resolver.createDislikeSong(mockCreateDislikeSongInput);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockDislikeSong);
    });

    // Тестирование, что метод createDislikeSong выбрасывает ошибку, если пользователь или песня не найдены
    it('должен выбрасывать ошибку, если пользователь или песня не найдены', async () => {
      jest.spyOn(service, 'createDislikeSong').mockRejectedValue(
        new NotFoundException('Пользователь или песня не найдены')
      );
      await expect(resolver.createDislikeSong({ userId: 1, songId: 1 })).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода deleteDislikeSong
  describe('deleteDislikeSong', () => {
    // Тестирование, что метод deleteDislikeSong удаляет запись о не понравившейся песне
    it('должен удалять запись о не понравившейся песне', async () => {
      // Мокаем вызов метода deleteDislikeSong
      jest.spyOn(service, 'deleteDislikeSong').mockResolvedValue(mockDislikeSong);
      const result = await resolver.deleteDislikeSong(1, 1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockDislikeSong);
    });

    // Тестирование, что метод deleteDislikeSong выбрасывает NotFoundException при удалении несуществующей записи
    it('должен выбрасывать NotFoundException при удалении несуществующей записи', async () => {
      jest.spyOn(service, 'deleteDislikeSong').mockRejectedValue(
        new NotFoundException('Запись не найдена')
      );
      await expect(resolver.deleteDislikeSong(1, 1)).rejects.toThrow(
        new NotFoundException('Запись не найдена')
      );
    });
  });
});