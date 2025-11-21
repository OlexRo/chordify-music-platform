// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { SingerCountryService } from '../singer-country.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии связи певца и страны
import { NotFoundException } from '@nestjs/common';
// Тип SingerCountry из Prisma
import { SingerCountry } from '@prisma/client';

// Мок-данные для связи певца и страны
const mockSingerCountry: SingerCountry = {
  id: 1,
  singerId: 1,
  countryId: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Мок-данные для певца
const mockSinger = {
  id: 1,
  singerName: 'Singer',
  createdAt: new Date(),
  updatedAt: new Date(),
  photoPath: 'path/to/photo',
  statusSinger: true,
  nickName: 'Nick',
  biography: 'Biography',
  birthDate: new Date(),
  deathDate: null,
  careerStart: new Date(),
  careerEnd: null,
  userId: 1,
};

// Мок-данные для страны
const mockCountry = {
  id: 1,
  titleCountry: 'Country',
  createdAt: new Date(),
  updatedAt: new Date(),
  descriptionCountry: 'Description',
  photoPath: 'path/to/photo',
};

// Описание группы тестов для SingerCountryService
describe('SingerCountryService', () => {
  // Переменная для хранения экземпляра SingerCountryService
  let service: SingerCountryService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SingerCountryService,
        {
          provide: PrismaService,
          useValue: {
            singerCountry: {
              findMany: jest.fn(), // Мок метода findMany для связей певца и страны
              findUnique: jest.fn(), // Мок метода findUnique для связей певца и страны
              create: jest.fn(), // Мок метода create для связей певца и страны
              delete: jest.fn(), // Мок метода delete для связей певца и страны
              findFirst: jest.fn(), // Мок метода findFirst для связей певца и страны
            },
            singer: {
              findUnique: jest.fn(), // Мок метода findUnique для певцов
            },
            country: {
              findUnique: jest.fn(), // Мок метода findUnique для стран
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<SingerCountryService>(SingerCountryService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllSingersCountries
  describe('findAllSingersCountries', () => {
    // Тестирование, что метод findAllSingersCountries возвращает массив связей певца и страны
    it('должен возвращать массив связей певца и страны', async () => {
      const result: SingerCountry[] = [mockSingerCountry];
      jest.spyOn(prisma.singerCountry, 'findMany').mockResolvedValue(result);
      expect(await service.findAllSingersCountries()).toBe(result);
    });
    // Тестирование, что метод findAllSingersCountries выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singerCountry, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllSingersCountries()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneSingerCountry
  describe('findOneSingerCountry', () => {
    // Тестирование, что метод findOneSingerCountry возвращает связь певца и страны по id
    it('должен возвращать связь певца и страны по id', async () => {
      jest.spyOn(prisma.singerCountry, 'findUnique').mockResolvedValue(mockSingerCountry);
      expect(await service.findOneSingerCountry(1)).toBe(mockSingerCountry);
    });
    // Тестирование, что метод findOneSingerCountry выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(prisma.singerCountry, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneSingerCountry(1)).rejects.toThrow(NotFoundException);
    });
    // Тестирование, что метод findOneSingerCountry выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singerCountry, 'findUnique').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findOneSingerCountry(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода createSingerCountry
  describe('createSingerCountry', () => {
    // Тестирование, что метод createSingerCountry создаёт связь певца и страны
    it('должен создавать связь певца и страны', async () => {
      const createSingerCountryInput = { singerId: 1, countryId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger);
      jest.spyOn(prisma.country, 'findUnique').mockResolvedValue(mockCountry);
      jest.spyOn(prisma.singerCountry, 'create').mockResolvedValue(mockSingerCountry);
      expect(await service.createSingerCountry(createSingerCountryInput)).toBe(mockSingerCountry);
    });
    // Тестирование, что метод createSingerCountry выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      const createSingerCountryInput = { singerId: 1, countryId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(service.createSingerCountry(createSingerCountryInput)).rejects.toThrow(NotFoundException);
    });
    // Тестирование, что метод createSingerCountry выбрасывает NotFoundException, если страна не найдена
    it('должен выбрасывать NotFoundException, если страна не найдена', async () => {
      const createSingerCountryInput = { singerId: 1, countryId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger);
      jest.spyOn(prisma.country, 'findUnique').mockResolvedValue(null);
      await expect(service.createSingerCountry(createSingerCountryInput)).rejects.toThrow(NotFoundException);
    });
    // Тестирование, что метод createSingerCountry выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      const createSingerCountryInput = { singerId: 1, countryId: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger);
      jest.spyOn(prisma.country, 'findUnique').mockResolvedValue(mockCountry);
      jest.spyOn(prisma.singerCountry, 'create').mockRejectedValue(new Error('Ошибка'));
      await expect(service.createSingerCountry(createSingerCountryInput)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода deleteSingerCountry
  describe('deleteSingerCountry', () => {
    // Тестирование, что метод deleteSingerCountry удаляет связь певца и страны
    it('должен удалять связь певца и страны', async () => {
      jest.spyOn(prisma.singerCountry, 'findFirst').mockResolvedValue(mockSingerCountry);
      jest.spyOn(prisma.singerCountry, 'delete').mockResolvedValue(mockSingerCountry);
      expect(await service.deleteSingerCountry(1, 1)).toBe(mockSingerCountry);
    });
    // Тестирование, что метод deleteSingerCountry выбрасывает NotFoundException, если связь не найдена
    it('должен выбрасывать NotFoundException, если связь не найдена', async () => {
      jest.spyOn(prisma.singerCountry, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteSingerCountry(1, 1)).rejects.toThrow(NotFoundException);
    });
    // Тестирование, что метод deleteSingerCountry выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singerCountry, 'findFirst').mockResolvedValue(mockSingerCountry);
      jest.spyOn(prisma.singerCountry, 'delete').mockRejectedValue(new Error('Ошибка'));
      await expect(service.deleteSingerCountry(1, 1)).rejects.toThrow('Ошибка');
    });
  });
});