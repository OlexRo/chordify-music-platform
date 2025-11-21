// Импортируем необходимые модули для тестирования
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import { CountryService } from '../country.service';
import axios from 'axios';

// Описание группы тестов для CountryService
describe('CountryService', () => {
  let service: CountryService;
  let prisma: PrismaService;

  // Мок-данные для списка стран
  const mockCountries = [
    {
      id: 1,
      titleCountry: 'Страна 1',
      descriptionCountry: 'Описание 1',
      photoPath: 'path/to/photo1.png',
    },
  ];

  // Мок-данные для одной страны
  const mockCountry = {
    id: 1,
    titleCountry: 'Страна 1',
    descriptionCountry: 'Описание 1',
    photoPath: 'path/to/photo1.png',
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CountryService,
        {
          provide: PrismaService,
          useValue: {
            country: {
              findMany: jest.fn(), // Мок метода findMany для стран
              findUnique: jest.fn(), // Мок метода findUnique для стран
              upsert: jest.fn(), // Мок метода upsert для стран
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<CountryService>(CountryService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис стран определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllCountries
  describe('findAllCountries', () => {
    // Тестирование, что метод findAllCountries возвращает массив стран
    it('должен возвращать массив стран', async () => {
      jest.spyOn(prisma.country, 'findMany').mockResolvedValue(mockCountries as any);
      const result = await service.findAllCountries();
      expect(result).toEqual(mockCountries);
      expect(prisma.country.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllCountries выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.country, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllCountries()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneCountry
  describe('findOneCountry', () => {
    // Тестирование, что метод findOneCountry возвращает страну по id
    it('должен возвращать страну по id', async () => {
      jest.spyOn(prisma.country, 'findUnique').mockResolvedValue(mockCountry as any);
      const result = await service.findOneCountry(1);
      expect(result).toEqual(mockCountry);
      expect(prisma.country.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод findOneCountry выбрасывает NotFoundException, если страна не найдена
    it('должен выбрасывать NotFoundException, если страна не найдена', async () => {
      jest.spyOn(prisma.country, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneCountry(1)).rejects.toThrow(
        new NotFoundException('Страна с id 1 не найдена'),
      );
    });
    // Тестирование, что метод findOneCountry выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.country, 'findUnique').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findOneCountry(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода fetchCountriesAndSave
  describe('fetchCountriesAndSave', () => {
    // Тестирование, что метод fetchCountriesAndSave успешно сохраняет страны
    it('должен успешно сохранять страны', async () => {
      const mockApiResponse = [
        {
          name: { common: 'Country 1' },
          flags: { png: 'path/to/flag1.png' },
        },
        {
          name: { common: 'Country 2' },
          flags: { png: 'path/to/flag2.png' },
        },
      ];
      jest.spyOn(axios, 'get').mockResolvedValue({ data: mockApiResponse });
      jest.spyOn(prisma.country, 'findMany').mockResolvedValue([]);
      jest.spyOn(prisma.country, 'upsert').mockResolvedValue(mockCountry as any);
      const result = await service.fetchCountriesAndSave();
      expect(result).toEqual('Страны были успешно выбраны и сохранены.');
      expect(axios.get).toHaveBeenCalledWith('https://restcountries.com/v3.1/all');
      expect(prisma.country.upsert).toHaveBeenCalledTimes(mockApiResponse.length);
    });
    // Тестирование, что метод fetchCountriesAndSave выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(axios, 'get').mockRejectedValue(new Error('Ошибка'));
      await expect(service.fetchCountriesAndSave()).rejects.toThrow('Ошибка');
    });
  });
});