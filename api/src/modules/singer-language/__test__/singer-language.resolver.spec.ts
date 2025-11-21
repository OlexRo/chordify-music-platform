// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { SingerLanguageResolver } from '../singer-language.resolver';
// Сервис для работы с певцами и их языками
import { SingerLanguageService } from '../singer-language.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для SingerLanguageResolver
describe('SingerLanguageResolver', () => {
  // Переменная для экземпляра SingerLanguageResolver
  let resolver: SingerLanguageResolver;
  // Переменная для экземпляра SingerLanguageService
  let service: SingerLanguageService;

  // Мок-данные для связи певца и языка
  const mockSingerLanguage = {
    id: 1,
    singerId: 1,
    languageId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление SingerLanguageResolver в провайдеры
        SingerLanguageResolver,
        // Замена SingerLanguageService на мок-сервис
        SingerLanguageService,
        {
          provide: PrismaService,
          useValue: {
            singerLanguage: {
              findMany: jest.fn(), // Мок метода findMany для связи певца и языка
              findUnique: jest.fn(), // Мок метода findUnique для связи певца и языка
              create: jest.fn(), // Мок метода create для связи певца и языка
              delete: jest.fn(), // Мок метода delete для связи певца и языка
              findFirst: jest.fn(), // Мок метода findFirst для связи певца и языка
            },
            singer: {
              findUnique: jest.fn(), // Мок метода findUnique для певцов
            },
            language: {
              findUnique: jest.fn(), // Мок метода findUnique для языков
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
    resolver = module.get<SingerLanguageResolver>(SingerLanguageResolver);
    service = module.get<SingerLanguageService>(SingerLanguageService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllSingersLanguages
  describe('findAllSingersLanguages', () => {
    // Тестирование, что метод findAllSingersLanguages возвращает список связей певца и языка
    it('должен возвращать список связей певца и языка', async () => {
      jest.spyOn(service, 'findAllSingersLanguages').mockResolvedValue([mockSingerLanguage]);
      const result = await resolver.findAllSingersLanguages();
      expect(result).toEqual([mockSingerLanguage]);
    });
    // Тестирование, что метод findAllSingersLanguages выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllSingersLanguages').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllSingersLanguages()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneSingerLanguage
  describe('findOneSingerLanguage', () => {
    // Тестирование, что метод findOneSingerLanguage выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(service, 'findOneSingerLanguage').mockRejectedValue(
        new NotFoundException('Язык с id 1 не найдена у певца'),
      );
      await expect(resolver.findOneSingerLanguage(1)).rejects.toThrow(
        new NotFoundException('Язык с id 1 не найдена у певца'),
      );
    });
  });

  // Описание тестов для метода createSingerLanguage
  describe('createSingerLanguage', () => {
    // Тестирование, что метод createSingerLanguage успешно создаёт связь певца и языка
    it('должен создавать связь певца и языка', async () => {
      const mockCreateSingerLanguageInput = {
        singerId: 1,
        languageId: 1,
      };
      jest.spyOn(service, 'createSingerLanguage').mockResolvedValue(mockSingerLanguage);
      const result = await resolver.createSingerLanguage(mockCreateSingerLanguageInput);
      expect(result).toEqual(mockSingerLanguage);
    });
    // Тестирование, что метод createSingerLanguage выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(service, 'createSingerLanguage').mockRejectedValue(
        new NotFoundException('Певец с id 1 не найден'),
      );
      await expect(
        resolver.createSingerLanguage({
          singerId: 1,
          languageId: 1,
        }),
      ).rejects.toThrow(NotFoundException);
    });
    // Тестирование, что метод createSingerLanguage выбрасывает NotFoundException, если язык не найден
    it('должен выбрасывать NotFoundException, если язык не найден', async () => {
      jest.spyOn(service, 'createSingerLanguage').mockRejectedValue(
        new NotFoundException('Язык с id 1 не найден'),
      );
      await expect(
        resolver.createSingerLanguage({
          singerId: 1,
          languageId: 1,
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода deleteSingerLanguage
  describe('deleteSingerLanguage', () => {
    // Тестирование, что метод deleteSingerLanguage выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(service, 'deleteSingerLanguage').mockRejectedValue(
        new NotFoundException('Язык с id 1 не найдена у певца с id 1'),
      );
      await expect(resolver.deleteSingerLanguage(1, 1)).rejects.toThrow(
        new NotFoundException('Язык с id 1 не найдена у певца с id 1'),
      );
    });
  });
});