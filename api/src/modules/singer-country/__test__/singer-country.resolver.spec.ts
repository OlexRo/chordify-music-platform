// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер, который будет тестироваться
import { SingerCountryResolver } from '../singer-country.resolver';
// Сервис, используемый резолвером
import { SingerCountryService } from '../singer-country.service';
// Тип SingerCountry из Prisma
import { SingerCountry } from '@prisma/client';
// DTO для создания связи певца и страны
import { CreateSingerCountryInput } from '../dto/create-singer-country.input';
// Сервисы для работы с JWT и конфигурацией
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
// Гвард для аутентификации
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';

// Описание группы тестов для SingerCountryResolver
describe('SingerCountryResolver', () => {

  // Переменная для хранения экземпляра резолвера
  let resolver: SingerCountryResolver;
  // Переменная для хранения экземпляра сервиса
  let singerCountryService: SingerCountryService;

  // Мок-данные для связи певца и страны
  const mockSingerCountry = {
    id: 1,
    singerId: 1,
    countryId: 1,
  };

  // Мок-данные для массива связей певцов и стран
  const mockSingerCountries = [mockSingerCountry];

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SingerCountryResolver,
        {
          provide: SingerCountryService,
          useValue: {
            findAllSingersCountries: jest.fn(), // Мок метода findAllSingersCountries
            findOneSingerCountry: jest.fn(), // Мок метода findOneSingerCountry
            createSingerCountry: jest.fn(), // Мок метода createSingerCountry
            deleteSingerCountry: jest.fn(), // Мок метода deleteSingerCountry
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(), // Мок метода sign
            verify: jest.fn(), // Мок метода verify
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(), // Мок метода get
          },
        },
        {
          provide: JwtAuthGuard,
          useValue: {
            canActivate: jest.fn().mockReturnValue(true), // Мок метода canActivate
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров резолвера и сервиса из модуля
    resolver = module.get<SingerCountryResolver>(SingerCountryResolver);
    singerCountryService = module.get<SingerCountryService>(SingerCountryService);
  });

  // Проверка, что резолвер определен
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Группа тестов для метода findAllSingersCountries
  describe('findAllSingersCountries', () => {
    // Тестирование, что метод возвращает массив связей певцов и стран
    it('должен возвращать массив связей певцов и стран', async () => {
      jest.spyOn(singerCountryService, 'findAllSingersCountries').mockResolvedValue(mockSingerCountries as SingerCountry[]);
      const result = await resolver.findAllSingersCountries();
      expect(result).toEqual(mockSingerCountries);
      expect(singerCountryService.findAllSingersCountries).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(singerCountryService, 'findAllSingersCountries').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllSingersCountries()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneSingerCountry
  describe('findOneSingerCountry', () => {
    // Тестирование, что метод возвращает связь певца и страны по id
    it('должен возвращать связь певца и страны по id', async () => {
      jest.spyOn(singerCountryService, 'findOneSingerCountry').mockResolvedValue(mockSingerCountry as SingerCountry);
      const result = await resolver.findOneSingerCountry(1);
      expect(result).toEqual(mockSingerCountry);
      expect(singerCountryService.findOneSingerCountry).toHaveBeenCalledWith(1);
    });
    // Тестирование, что метод выбрасывает ошибку, если связь не найдена
    it('должен выбрасывать ошибку, если связь не найдена', async () => {
      jest.spyOn(singerCountryService, 'findOneSingerCountry').mockResolvedValue(null);
      await expect(resolver.findOneSingerCountry(1)).rejects.toThrow('Связь певца и страны с id 1 не найдена');
    });
  });

  // Группа тестов для метода createSingerCountry
  describe('createSingerCountry', () => {
    // Тестирование, что метод создает связь певца и страны
    it('должен создавать связь певца и страны', async () => {
      const createSingerCountryInput: CreateSingerCountryInput = {
        singerId: 1,
        countryId: 1,
      };
      jest.spyOn(singerCountryService, 'createSingerCountry').mockResolvedValue(mockSingerCountry as SingerCountry);
      const result = await resolver.createSingerCountry(createSingerCountryInput);
      expect(result).toEqual(mockSingerCountry);
      expect(singerCountryService.createSingerCountry).toHaveBeenCalledWith(createSingerCountryInput);
    });
    // Тестирование, что метод выбрасывает ошибку при создании связи
    it('должен выбрасывать ошибку при создании связи', async () => {
      const createSingerCountryInput: CreateSingerCountryInput = {
        singerId: 1,
        countryId: 1,
      };
      jest.spyOn(singerCountryService, 'createSingerCountry').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.createSingerCountry(createSingerCountryInput)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода deleteSingerCountry
  describe('deleteSingerCountry', () => {
    // Тестирование, что метод удаляет связь певца и страны
    it('должен удалять связь певца и страны', async () => {
      const mockDeletedSingerCountry = {
        id: 1,
        singerId: 1,
        countryId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      jest.spyOn(singerCountryService, 'deleteSingerCountry').mockResolvedValue(mockDeletedSingerCountry);
      const result = await resolver.deleteSingerCountry(1, 1);
      expect(result).toEqual(mockDeletedSingerCountry);
      expect(singerCountryService.deleteSingerCountry).toHaveBeenCalledWith(1, 1);
    });
    // Тестирование, что метод выбрасывает ошибку при удалении связи
    it('должен выбрасывать ошибку при удалении связи', async () => {
      jest.spyOn(singerCountryService, 'deleteSingerCountry').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.deleteSingerCountry(1, 1)).rejects.toThrow('Ошибка');
    });
  });
});