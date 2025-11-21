// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { CountryResolver } from '../country.resolver';
// Сервис для работы со странами
import { CountryService } from '../country.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для CountryResolver
describe('CountryResolver', () => {

  // Переменная для экземпляра CountryResolver
  let resolver: CountryResolver;
  // Переменная для экземпляра CountryService
  let service: CountryService;

  // Мок-данные для списка стран
  const mockCountries = [
    {
      id: 1,
      titleCountry: 'Страна 1',
      descriptionCountry: 'Описание 1',
      photoPath: 'path/to/photo1.png',
      createdAt: new Date(),
      updatedAt: new Date()
    },
  ];

  // Мок-данные для одной страны
  const mockCountry = {
    id: 1,
    titleCountry: 'Страна 1',
    descriptionCountry: 'Описание 1',
    photoPath: 'path/to/photo1.png',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление CountryResolver в провайдеры
        CountryResolver,
        {
          provide: CountryService,
          useValue: {
            findAllCountries: jest.fn(), // Мок метода findAllCountries
            findOneCountry: jest.fn(), // Мок метода findOneCountry
            fetchCountriesAndSave: jest.fn(), // Мок метода fetchCountriesAndSave
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<CountryResolver>(CountryResolver);
    service = module.get<CountryService>(CountryService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllCountries
  describe('findAllCountries', () => {
    // Тестирование, что метод findAllCountries возвращает список стран
    it('должен возвращать список стран', async () => {
      // Мокаем вызов метода findAllCountries
      jest.spyOn(service, 'findAllCountries').mockResolvedValue(mockCountries);
      const result = await resolver.findAllCountries();
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockCountries);
    });
    // Тестирование, что метод findAllCountries выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllCountries').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllCountries()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneCountry
  describe('findOneCountry', () => {
    // Тестирование, что метод findOneCountry возвращает страну по id
    it('должен возвращать страну по id', async () => {
      // Мокаем вызов метода findOneCountry
      jest.spyOn(service, 'findOneCountry').mockResolvedValue(mockCountry);
      const result = await resolver.findOneCountry(1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockCountry);
    });
    // Тестирование, что метод findOneCountry выбрасывает NotFoundException, если страна не найдена
    it('должен выбрасывать NotFoundException, если страна не найдена', async () => {
      jest.spyOn(service, 'findOneCountry').mockRejectedValue(
        new NotFoundException('Страна с id 1 не найдена'),
      );
      await expect(resolver.findOneCountry(1)).rejects.toThrow(
        new NotFoundException('Страна с id 1 не найдена'),
      );
    });
  });

  // Описание тестов для метода fetchCountries
  describe('fetchCountries', () => {
    // Тестирование, что метод fetchCountries успешно сохраняет страны
    it('должен успешно сохранять страны', async () => {
      // Мокаем вызов метода fetchCountriesAndSave
      jest.spyOn(service, 'fetchCountriesAndSave').mockResolvedValue('Страны были успешно выбраны и сохранены.');
      const result = await resolver.fetchCountries();
      // Проверка, что результат совпадает с ожидаемым значением
      expect(result).toEqual('Страны были успешно выбраны и сохранены.');
    });
    // Тестирование, что метод fetchCountries выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'fetchCountriesAndSave').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.fetchCountries()).rejects.toThrow('Ошибка');
    });
  });
});