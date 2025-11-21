// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов, связанных с певцами
import { SingerResolver } from '../singer.resolver';
// Сервис для работы с данными певцов
import { SingerService } from '../singer.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей пользователей
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с базой данных через Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение для обработки ошибок, связанных с отсутствием данных
import { NotFoundException } from '@nestjs/common';

// Описание тестов для SingerResolver
describe('SingerResolver', () => {
  // Переменная для экземпляра SingerResolver
  let resolver: SingerResolver;
  // Переменная для экземпляра SingerService
  let service: SingerService;

  // Мок-данные для списка певцов
  const mockSingers = [
    {
      id: 1,
      statusSinger: true,
      singerName: 'Певец 1',
      nickName: 'Псевдоним 1',
      biography: 'Биография Певца 1',
      photoPath: '/upload/singer-photo/singer1.jpg',
      birthDate: new Date('1990-01-01'),
      deathDate: null,
      careerStart: new Date('2010-01-01'),
      careerEnd: null,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
      userId: 1,
    },
  ];

  // Мок-данные для одного певца
  const mockSinger = {
    id: 1,
    statusSinger: true,
    singerName: 'Певец 1',
    nickName: 'Псевдоним 1',
    biography: 'Биография Певца 1',
    photoPath: '/upload/singer-photo/singer1.jpg',
    birthDate: new Date('1990-01-01'),
    deathDate: null,
    careerStart: new Date('2010-01-01'),
    careerEnd: null,
    createdAt: new Date('2024-01-01T10:00:00Z'),
    updatedAt: new Date('2024-01-01T10:00:00Z'),
    userId: 1,
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление SingerResolver в провайдеры
        SingerResolver,
        // Замена SingerService на мок-сервис
        SingerService,
        {
          provide: PrismaService,
          useValue: {
            singer: {
              findMany: jest.fn(), // Мок метода findMany для певцов
              findUnique: jest.fn(), // Мок метода findUnique для певцов
              create: jest.fn(), // Мок метода create для певцов
              update: jest.fn(), // Мок метода update для певцов
              delete: jest.fn(), // Мок метода delete для певцов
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
    resolver = module.get<SingerResolver>(SingerResolver);
    service = module.get<SingerService>(SingerService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllSingers
  describe('findAllSingers', () => {
    // Тестирование, что метод findAllSingers возвращает список певцов
    it('должен возвращать список певцов', async () => {
      jest.spyOn(service, 'findAllSingers').mockResolvedValue(mockSingers);
      const result = await resolver.findAllSingers();
      expect(result).toEqual(mockSingers);
    });
    // Тестирование, что метод findAllSingers выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllSingers').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllSingers()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneSinger
  describe('findOneSinger', () => {
    // Тестирование, что метод findOneSinger возвращает певца по id
    it('должен возвращать певца по id', async () => {
      jest.spyOn(service, 'findOneSinger').mockResolvedValue(mockSinger);
      const result = await resolver.findOneSinger(1);
      expect(result).toEqual(mockSinger);
    });
    // Тестирование, что метод findOneSinger выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(service, 'findOneSinger').mockRejectedValue(
        new NotFoundException('Певец с id 1 не найден'),
      );
      await expect(resolver.findOneSinger(1)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
  });

  // Описание тестов для метода createSinger
  describe('createSinger', () => {
    // Тестирование, что метод createSinger создаёт певца
    it('должен создавать певца', async () => {
      const mockCreateSingerInput = {
        statusSinger: true,
        singerName: 'Новый певец',
        nickName: 'Новый псевдоним',
        biography: 'Биография нового певца',
        birthDate: new Date('1990-01-01'),
        careerStart: new Date('2010-01-01'),
      };
      jest.spyOn(service, 'createSinger').mockResolvedValue(mockSinger);
      const result = await resolver.createSinger(1, mockCreateSingerInput, undefined);
      expect(result).toEqual(mockSinger);
    });
    // Тестирование, что метод createSinger выбрасывает ошибку, если пользователь не найден
    it('должен выбрасывать ошибку, если пользователь не найден', async () => {
      jest.spyOn(service, 'createSinger').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
      await expect(
        resolver.createSinger(1, {
          statusSinger: true,
          singerName: 'Новый певец',
          nickName: 'Новый псевдоним',
          biography: 'Биография нового певца',
          birthDate: new Date('1990-01-01'),
          careerStart: new Date('2010-01-01'),
        }, undefined),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода updateSinger
  describe('updateSinger', () => {
    // Тестирование, что метод updateSinger обновляет певца
    it('должен обновлять певца', async () => {
      const mockUpdateSingerInput = {
        statusSinger: true,
        singerName: 'Обновленный певец',
        nickName: 'Обновленный псевдоним',
        biography: 'Обновленная биография',
        birthDate: new Date('1990-01-01'),
        careerStart: new Date('2010-01-01'),
      };
      jest.spyOn(service, 'updateSinger').mockResolvedValue(mockSinger);
      const result = await resolver.updateSinger(1, mockUpdateSingerInput, undefined);
      expect(result).toEqual(mockSinger);
    });
    // Тестирование, что метод updateSinger выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(service, 'updateSinger').mockRejectedValue(
        new NotFoundException('Певец с id 1 не найден'),
      );
      await expect(
        resolver.updateSinger(1, {
          statusSinger: true,
          singerName: 'Обновленный певец',
          nickName: 'Обновленный псевдоним',
          biography: 'Обновленная биография',
          birthDate: new Date('1990-01-01'),
          careerStart: new Date('2010-01-01'),
        }, undefined),
      ).rejects.toThrow(new NotFoundException('Певец с id 1 не найден'));
    });
  });

  // Описание тестов для метода deleteSinger
  describe('deleteSinger', () => {
    // Тестирование, что метод deleteSinger удаляет певца
    it('должен удалять певца', async () => {
      jest.spyOn(service, 'deleteSinger').mockResolvedValue(mockSinger);
      const result = await resolver.delete(1);
      expect(result).toEqual(mockSinger);
    });
    // Тестирование, что метод deleteSinger выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(service, 'deleteSinger').mockRejectedValue(
        new NotFoundException('Певец с id 1 не найден'),
      );
      await expect(resolver.delete(1)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
  });

  // Описание тестов для метода createSingerStatus
  describe('createSingerStatus', () => {
    // Тестирование, что метод createSingerStatus изменяет статус певца
    it('должен изменять статус певца', async () => {
      jest.spyOn(service, 'createSingerStatus').mockResolvedValue(mockSinger);
      const result = await resolver.createSingerStatus(1);
      expect(result).toEqual(mockSinger);
    });
    // Тестирование, что метод createSingerStatus выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(service, 'createSingerStatus').mockRejectedValue(
        new NotFoundException('Певец с id 1 не найден'),
      );
      await expect(resolver.createSingerStatus(1)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
  });
});