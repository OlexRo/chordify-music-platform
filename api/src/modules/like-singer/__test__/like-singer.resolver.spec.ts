// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { LikeSingerResolver } from '../like-singer.resolver';
// Сервис для работы с избранными певцами
import { LikeSingerService } from '../like-singer.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для LikeSingerResolver
describe('LikeSingerResolver', () => {

  // Переменная для экземпляра LikeSingerResolver
  let resolver: LikeSingerResolver;
  // Переменная для экземпляра LikeSingerService
  let service: LikeSingerService;

  // Мок-данные для списка избранных певцов
  const mockLikeSingers = [
    {
      id: 1,
      userId: 1,
      singerId: 1,
      flag: true,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    }
  ];

  // Мок-данные для одного избранного певца
  const mockLikeSinger = {
    id: 1,
    userId: 1,
    singerId: 1,
    flag: true,
    createdAt: new Date('2024-01-01T10:00:00Z'),
    updatedAt: new Date('2024-01-01T10:00:00Z'),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление LikeSingerResolver в провайдеры
        LikeSingerResolver,
        // Замена LikeSingerService на мок-сервис
        LikeSingerService,
        {
          provide: PrismaService,
          useValue: { likeSinger: {
              findMany: jest.fn(), // Мок метода findMany для избранных певцов
              findUnique: jest.fn(), // Мок метода findUnique для избранных певцов
              create: jest.fn(), // Мок метода create для избранных певцов
              delete: jest.fn(), // Мок метода delete для избранных певцов
            }
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<LikeSingerResolver>(LikeSingerResolver);
    service = module.get<LikeSingerService>(LikeSingerService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllLikeSingers
  describe('findAllLikeSingers', () => {
    // Тестирование, что метод findAllLikeSingers возвращает список избранных певцов
    it('должен возвращать список избранных певцов', async () => {
      jest.spyOn(service, 'findAllLikeSingers').mockResolvedValue(mockLikeSingers);
      const result = await resolver.findAllLikeSingers(1);
      expect(result).toEqual(mockLikeSingers);
    });
    // Тестирование, что метод findAllLikeSingers выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllLikeSingers').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllLikeSingers(1)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода createLikeSinger
  describe('createLikeSinger', () => {
    // Тестирование, что метод createLikeSinger успешно создаёт избранного певца
    it('должен создавать избранного певца', async () => {
      const mockLikeSingerInput = {
        userId: 1,
        singerId: 1,
      };
      jest.spyOn(service, 'createLikeSinger').mockResolvedValue(mockLikeSinger);
      const result = await resolver.createLikeSinger(mockLikeSingerInput);
      expect(result).toEqual(mockLikeSinger);
    });
    // Тестирование, что метод createLikeSinger выбрасывает ошибку, если певец не найден
    it('должен выбрасывать ошибку, если певец не найден', async () => {
      jest.spyOn(service, 'createLikeSinger').mockRejectedValue(
        new NotFoundException('Певец с id 1 не найден'),
      );
      await expect(
        resolver.createLikeSinger({
          userId: 1,
          singerId: 1,
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода deleteLikeSinger
  describe('deleteLikeSinger', () => {
    // Тестирование, что метод deleteLikeSinger успешно удаляет избранного певца
    it('должен удалять избранного певца', async () => {
      jest.spyOn(service, 'deleteLikeSinger').mockResolvedValue(mockLikeSinger);
      const result = await resolver.deleteLikeSinger(1, 1);
      expect(result).toEqual(mockLikeSinger);
    });
    // Тестирование, что метод deleteLikeSinger выбрасывает NotFoundException при отсутствии избранного певца
    it('должен выбрасывать NotFoundException при отсутствии избранного певца', async () => {
      jest.spyOn(service, 'deleteLikeSinger').mockRejectedValue(
        new NotFoundException('Избранный певец с userId 1 и singerId 1 не найден')
      );
      await expect(resolver.deleteLikeSinger(1, 1)).rejects.toThrow(
        new NotFoundException('Избранный певец с userId 1 и singerId 1 не найден')
      );
    });
  });
});