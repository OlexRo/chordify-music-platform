// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов, связанных с наградами певцов
import { SingerAwardResolver } from '../singer-award.resolver';
// Сервис для работы с наградами певцов
import { SingerAwardService } from '../singer-award.service';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей пользователя
import { RoleGuard } from '../../../guard/user-role.guard';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';
// DTO для создания связи певца и награды
import { CreateSingerAwardInput } from '../dto/create-singer-award.input';

// Описание тестов для SingerAwardResolver
describe('SingerAwardResolver', () => {

  // Переменная для экземпляра SingerAwardResolver
  let resolver: SingerAwardResolver;
  // Переменная для экземпляра SingerAwardService
  let service: SingerAwardService;

  // Мок-данные для списка связей певцов и наград
  const mockSingerAwards = [
    {
      id: 1,
      singerId: 1,
      awardId: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Мок-данные для одной связи певца и награды
  const mockSingerAward = {
    id: 1,
    singerId: 1,
    awardId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление SingerAwardResolver в провайдеры
        SingerAwardResolver,
        // Добавление SingerAwardService в провайдеры
        SingerAwardService,
        {
          provide: PrismaService,
          useValue: {
            singerAward: {
              findMany: jest.fn(), // Мок метода findMany для связей певцов и наград
              findUnique: jest.fn(), // Мок метода findUnique для связей певцов и наград
              create: jest.fn(), // Мок метода create для связей певцов и наград
              delete: jest.fn(), // Мок метода delete для связей певцов и наград
            },
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      // Замена использования RoleGuard на мок-данные для тестов
      .overrideGuard(RoleGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<SingerAwardResolver>(SingerAwardResolver);
    service = module.get<SingerAwardService>(SingerAwardService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllSingersAwards
  describe('findAllSingersAwards', () => {
    // Тестирование, что метод findAllSingersAwards возвращает список связей певцов и наград
    it('должен возвращать список связей певцов и наград', async () => {
      jest.spyOn(service, 'findAllSingersAwards').mockResolvedValue(mockSingerAwards);
      const result = await resolver.findAllSingersAwards();
      expect(result).toEqual(mockSingerAwards);
    });
    // Тестирование, что метод findAllSingersAwards выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllSingersAwards').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllSingersAwards()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneSingerAward
  describe('findOneSingerAward', () => {
    // Тестирование, что метод findOneSingerAward возвращает связь певца и награды по id
    it('должен возвращать связь певца и награды по id', async () => {
      jest.spyOn(service, 'findOneSingerAward').mockResolvedValue(mockSingerAward);
      const result = await resolver.findOneSingerAward(1);
      expect(result).toEqual(mockSingerAward);
    });
    // Тестирование, что метод findOneSingerAward выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(service, 'findOneSingerAward').mockRejectedValue(
        new NotFoundException('Связь певца и награды с id 1 не найдена'),
      );
      await expect(resolver.findOneSingerAward(1)).rejects.toThrow(
        new NotFoundException('Связь певца и награды с id 1 не найдена'),
      );
    });
  });

  // Описание тестов для метода createSingerAward
  describe('createSingerAward', () => {
    // Тестирование, что метод createSingerAward создаёт связь певца и награды
    it('должен создавать связь певца и награды', async () => {
      const mockCreateInput: CreateSingerAwardInput = {
        singerId: 1,
        awardId: 1,
      };
      jest.spyOn(service, 'createSingerAward').mockResolvedValue(mockSingerAward);
      const result = await resolver.createSingerAward(mockCreateInput);
      expect(result).toEqual(mockSingerAward);
    });
    // Тестирование, что метод createSingerAward выбрасывает ошибку, если певец или награда не найдены
    it('должен выбрасывать ошибку, если певец или награда не найдены', async () => {
      jest.spyOn(service, 'createSingerAward').mockRejectedValue(
        new NotFoundException('Певец или награда не найдены'),
      );
      await expect(
        resolver.createSingerAward({
          singerId: 1,
          awardId: 1,
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода deleteSingerAward
  describe('deleteSingerAward', () => {
    // Тестирование, что метод deleteSingerAward возвращает удаленную связь певца и награды
    it('должен возвращать удаленную связь певца и награды', async () => {
      const mockDeletedRecord = {
        id: 1,
        singerId: 1,
        awardId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      jest.spyOn(service, 'deleteSingerAward').mockResolvedValue(mockDeletedRecord);
      const result = await resolver.deleteSingerAward(1, 1);
      expect(result).toEqual(mockDeletedRecord);
    });
    // Тестирование, что метод deleteSingerAward выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(service, 'deleteSingerAward').mockRejectedValue(
        new NotFoundException('Связь певца и награды не найдена'),
      );
      await expect(resolver.deleteSingerAward(1, 1)).rejects.toThrow(
        new NotFoundException('Связь певца и награды не найдена'),
      );
    });
  });
});