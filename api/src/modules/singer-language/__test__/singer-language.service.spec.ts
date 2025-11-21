// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { SingerLanguageService } from '../singer-language.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Тип SingerLanguage из Prisma клиента
import { SingerLanguage } from '@prisma/client';

// Глобальные переменные для хранения экземпляров сервисов
let service: SingerLanguageService;
let prisma: PrismaService;

// Мок-данные для певца
const mockSinger = {
  id: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  statusSinger: true,
  singerName: 'Test Singer',
  nickName: 'Test Nickname',
  biography: 'Test Biography',
  photoPath: 'test/path.jpg',
  birthDate: new Date(),
  deathDate: null,
  careerStart: new Date(),
  careerEnd: null,
  userId: 1,
};

// Мок-данные для языка
const mockLanguage = {
  id: 1,
  titleLanguage: 'English',
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Мок-данные для связи певца и языка
const mockSingerLanguage: SingerLanguage = {
  id: 1,
  singerId: 1,
  languageId: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Подготовка модуля перед каждым тестом
beforeEach(async () => {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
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
  }).compile(); // Компиляция модуля
  // Получение экземпляров сервисов из модуля
  service = module.get<SingerLanguageService>(SingerLanguageService);
  prisma = module.get<PrismaService>(PrismaService);
});

// Описание группы тестов для SingerLanguageService
describe('SingerLanguageService', () => {
  // Проверка, что сервис определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllSingersLanguages
  describe('findAllSingersLanguages', () => {
    // Тестирование, что метод возвращает массив связей певца и языка
    it('должен возвращать массив связей певца и языка', async () => {
      jest.spyOn(prisma.singerLanguage, 'findMany').mockResolvedValue([mockSingerLanguage]);
      expect(await service.findAllSingersLanguages()).toEqual([mockSingerLanguage]);
    });
    // Тестирование, что метод выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singerLanguage, 'findMany').mockRejectedValue(new Error('Неизвестная ошибка'));
      await expect(service.findAllSingersLanguages()).rejects.toThrow('Неизвестная ошибка');
    });
  });

  // Группа тестов для метода findOneSingerLanguage
  describe('findOneSingerLanguage', () => {
    // Тестирование, что метод возвращает связь певца и языка по id
    it('должен возвращать связь певца и языка по id', async () => {
      jest.spyOn(prisma.singerLanguage, 'findUnique').mockResolvedValue(mockSingerLanguage);
      expect(await service.findOneSingerLanguage(1)).toBe(mockSingerLanguage);
    });
    // Тестирование, что метод выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(prisma.singerLanguage, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneSingerLanguage(1)).rejects.toThrow('Язык с id 1 не найдена у певца');
    });
    // Тестирование, что метод выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singerLanguage, 'findUnique').mockRejectedValue(new Error('Неизвестная ошибка'));
      await expect(service.findOneSingerLanguage(1)).rejects.toThrow('Неизвестная ошибка');
    });
  });

  // Группа тестов для метода createSingerLanguage
  describe('createSingerLanguage', () => {
    // Тестирование, что метод создаёт связь певца и языка
    it('должен создавать связь певца и языка', async () => {
      const createSingerLanguageInput = { singerId: 1, languageId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger);
      jest.spyOn(prisma.language, 'findUnique').mockResolvedValue(mockLanguage);
      jest.spyOn(prisma.singerLanguage, 'findUnique').mockResolvedValue(null);
      jest.spyOn(prisma.singerLanguage, 'create').mockResolvedValue(mockSingerLanguage);
      expect(await service.createSingerLanguage(createSingerLanguageInput)).toBe(mockSingerLanguage);
    });
    // Тестирование, что метод выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      const createSingerLanguageInput = { singerId: 1, languageId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(service.createSingerLanguage(createSingerLanguageInput)).rejects.toThrow('Певец с id 1 не найден');
    });
    // Тестирование, что метод выбрасывает NotFoundException, если язык не найден
    it('должен выбрасывать NotFoundException, если язык не найден', async () => {
      const createSingerLanguageInput = { singerId: 1, languageId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger);
      jest.spyOn(prisma.language, 'findUnique').mockResolvedValue(null);
      await expect(service.createSingerLanguage(createSingerLanguageInput)).rejects.toThrow('Язык с id 1 не найден');
    });
    // Тестирование, что метод выбрасывает NotFoundException, если связь уже существует
    it('должен выбрасывать NotFoundException, если связь уже существует', async () => {
      const createSingerLanguageInput = { singerId: 1, languageId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger);
      jest.spyOn(prisma.language, 'findUnique').mockResolvedValue(mockLanguage);
      jest.spyOn(prisma.singerLanguage, 'findUnique').mockResolvedValue(mockSingerLanguage);
      await expect(service.createSingerLanguage(createSingerLanguageInput)).rejects.toThrow('Язык с id 1 уже есть у певца с id 1');
    });
    // Тестирование, что метод выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      const createSingerLanguageInput = { singerId: 1, languageId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger);
      jest.spyOn(prisma.language, 'findUnique').mockResolvedValue(mockLanguage);
      jest.spyOn(prisma.singerLanguage, 'findUnique').mockResolvedValue(null);
      jest.spyOn(prisma.singerLanguage, 'create').mockRejectedValue(new Error('Неизвестная ошибка'));
      await expect(service.createSingerLanguage(createSingerLanguageInput)).rejects.toThrow('Неизвестная ошибка');
    });
  });

  // Группа тестов для метода deleteSingerLanguage
  describe('deleteSingerLanguage', () => {
    // Тестирование, что метод удаляет связь певца и языка
    it('должен удалять связь певца и языка', async () => {
      jest.spyOn(prisma.singerLanguage, 'findFirst').mockResolvedValue(mockSingerLanguage);
      jest.spyOn(prisma.singerLanguage, 'delete').mockResolvedValue(mockSingerLanguage);
      expect(await service.deleteSingerLanguage(1, 1)).toBe(mockSingerLanguage);
    });
    // Тестирование, что метод выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(prisma.singerLanguage, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteSingerLanguage(1, 1)).rejects.toThrow('Язык с id 1 не найдена у певца с id 1');
    });
    // Тестирование, что метод выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singerLanguage, 'findFirst').mockResolvedValue(mockSingerLanguage);
      jest.spyOn(prisma.singerLanguage, 'delete').mockRejectedValue(new Error('Неизвестная ошибка'));
      await expect(service.deleteSingerLanguage(1, 1)).rejects.toThrow('Неизвестная ошибка');
    });
  });
});