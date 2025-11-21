// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { LanguageService } from '../language.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии языка
import { NotFoundException } from '@nestjs/common';
// Массив с языками
import { languages } from '../../../common/const/languages';

// Описание группы тестов для LanguageService
describe('LanguageService', () => {

  // Переменная для хранения экземпляра LanguageService
  let service: LanguageService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка языков
  const mockLanguages = [
    {
      id: 1,
      titleLanguage: 'English'
    },
    {
      id: 2,
      titleLanguage: 'Russian'
    }
  ];

  // Мок-данные для одного языка
  const mockLanguage = {
    id: 1,
    titleLanguage: 'English'
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LanguageService,
        // Добавление LanguageService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            language: {
              findMany: jest.fn(), // Мок метода findMany для языков
              findUnique: jest.fn(), // Мок метода findUnique для языков
              upsert: jest.fn(), // Мок метода upsert для языков
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<LanguageService>(LanguageService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис языков определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllLanguages
  describe('findAllLanguages', () => {
    // Тестирование, что метод findAllLanguages возвращает массив языков
    it('должен возвращать массив языков', async () => {
      jest.spyOn(prisma.language, 'findMany').mockResolvedValue(mockLanguages as any);
      const result = await service.findAllLanguages();
      expect(result).toEqual(mockLanguages);
      expect(prisma.language.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllLanguages выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.language, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllLanguages()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneLanguage
  describe('findOneLanguage', () => {
    // Тестирование, что метод findOneLanguage возвращает язык по id
    it('должен возвращать язык по id', async () => {
      jest.spyOn(prisma.language, 'findUnique').mockResolvedValue(mockLanguage as any);
      const result = await service.findOneLanguage(1);
      expect(result).toEqual(mockLanguage);
      expect(prisma.language.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод findOneLanguage выбрасывает NotFoundException, если язык не найден
    it('должен выбрасывать NotFoundException, если язык не найден', async () => {
      jest.spyOn(prisma.language, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneLanguage(1)).rejects.toThrow(
        new NotFoundException('Язык с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода fetchLanguagesAndSave
  describe('fetchLanguagesAndSave', () => {
    // Тестирование, что метод fetchLanguagesAndSave сохраняет языки
    it('должен сохранять языки', async () => {
      jest.spyOn(prisma.language, 'findMany').mockResolvedValue([]);
      jest.spyOn(prisma.language, 'upsert').mockResolvedValue(mockLanguage as any);
      const result = await service.fetchLanguagesAndSave();
      expect(result).toEqual('Языки были успешно выбраны и сохранены.');
      expect(prisma.language.upsert).toHaveBeenCalledTimes(Object.values(languages).length);
    });
    // Тестирование, что метод fetchLanguagesAndSave выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.language, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.fetchLanguagesAndSave()).rejects.toThrow('Ошибка');
    });
  });
});