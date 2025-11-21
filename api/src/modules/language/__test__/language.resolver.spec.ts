// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { LanguageResolver } from '../language.resolver';
// Сервис для работы с языками
import { LanguageService } from '../language.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для LanguageResolver
describe('LanguageResolver', () => {

  // Переменная для экземпляра LanguageResolver
  let resolver: LanguageResolver;
  // Переменная для экземпляра LanguageService
  let service: LanguageService;

  // Мок-данные для списка языков
  const mockLanguages = [
    {
      id: 1,
      titleLanguage: 'Английский',
      code: 'en',
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    },
  ];

  // Мок-данные для одного языка
  const mockLanguage = {
    id: 1,
    titleLanguage: 'Английский',
    code: 'en',
    createdAt: new Date('2024-01-01T10:00:00Z'),
    updatedAt: new Date('2024-01-01T10:00:00Z'),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление LanguageResolver в провайдеры
        LanguageResolver,
        // Замена LanguageService на мок-сервис
        {
          provide: LanguageService,
          useValue: {
            findAllLanguages: jest.fn(), // Мок метода findAllLanguages
            findOneLanguage: jest.fn(), // Мок метода findOneLanguage
            fetchLanguagesAndSave: jest.fn(), // Мок метода fetchLanguagesAndSave
          },
        },
        {
          provide: PrismaService,
          useValue: {}, // Мок PrismaService, если он используется в LanguageService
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
    resolver = module.get<LanguageResolver>(LanguageResolver);
    service = module.get<LanguageService>(LanguageService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllLanguages
  describe('findAllLanguages', () => {
    // Тестирование, что метод findAllLanguages возвращает список языков
    it('должен возвращать список языков', async () => {
      // Мокаем вызов метода findAllLanguages
      jest.spyOn(service, 'findAllLanguages').mockResolvedValue(mockLanguages);
      const result = await resolver.findAllLanguages();
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockLanguages);
    });
    // Тестирование, что метод findAllLanguages выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllLanguages').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllLanguages()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneLanguage
  describe('findOneLanguage', () => {
    // Тестирование, что метод findOneLanguage возвращает язык по id
    it('должен возвращать язык по id', async () => {
      // Мокаем вызов метода findOneLanguage
      jest.spyOn(service, 'findOneLanguage').mockResolvedValue(mockLanguage);
      const result = await resolver.findOneLanguage(1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockLanguage);
    });
    // Тестирование, что метод findOneLanguage выбрасывает NotFoundException, если язык не найден
    it('должен выбрасывать NotFoundException, если язык не найден', async () => {
      jest.spyOn(service, 'findOneLanguage').mockRejectedValue(
        new NotFoundException('Язык с id 1 не найден'),
      );
      await expect(resolver.findOneLanguage(1)).rejects.toThrow(
        new NotFoundException('Язык с id 1 не найден'),
      );
    });
  });

  // Описание тестов для метода fetchLanguagesAndSave
  describe('fetchLanguagesAndSave', () => {
    // Тестирование, что метод fetchLanguagesAndSave возвращает строку успешного завершения
    it('должен возвращать строку успешного завершения', async () => {
      // Мокаем вызов метода fetchLanguagesAndSave
      jest.spyOn(service, 'fetchLanguagesAndSave').mockResolvedValue('Языки успешно загружены и сохранены');
      const result = await resolver.fetchLanguagesAndSave();
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual('Языки успешно загружены и сохранены');
    });
    // Тестирование, что метод fetchLanguagesAndSave выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'fetchLanguagesAndSave').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.fetchLanguagesAndSave()).rejects.toThrow('Ошибка');
    });
  });
});