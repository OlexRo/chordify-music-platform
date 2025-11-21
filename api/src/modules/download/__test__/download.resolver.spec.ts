// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов, связанных с загрузками
import { DownloadResolver } from '../download.resolver';
// Сервис для работы с загрузками
import { DownloadService } from '../download.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для DownloadResolver
describe('DownloadResolver', () => {
  // Переменная для экземпляра DownloadResolver
  let resolver: DownloadResolver;
  // Переменная для экземпляра DownloadService
  let service: DownloadService;

  // Мок-данные для списка загрузок
  const mockDownloads = [
    {
      id: 1,
      userId: 1,
      songId: 1,
      flag: true,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    },
  ];

  // Мок-данные для одной загрузки
  const mockDownload = {
    id: 1,
    userId: 1,
    songId: 1,
    flag: true,
    createdAt: new Date('2024-01-01T10:00:00Z'),
    updatedAt: new Date('2024-01-01T10:00:00Z'),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление DownloadResolver в провайдеры
        DownloadResolver,
        // Замена DownloadService на мок-сервис
        DownloadService,
        {
          provide: PrismaService,
          useValue: {
            download: {
              findMany: jest.fn(), // Мок метода findMany для загрузок
              findUnique: jest.fn(), // Мок метода findUnique для загрузок
              create: jest.fn(), // Мок метода create для загрузок
              delete: jest.fn(), // Мок метода delete для загрузок
            },
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    // Получение экземпляров resolver и service из модуля
    resolver = module.get<DownloadResolver>(DownloadResolver);
    service = module.get<DownloadService>(DownloadService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllDownload
  describe('findAllDownload', () => {
    // Тестирование, что метод findAllDownload возвращает список загрузок
    it('должен возвращать список загрузок', async () => {
      // Мокаем вызов метода findAllDownload
      jest.spyOn(service, 'findAllDownload').mockResolvedValue(mockDownloads);
      const result = await resolver.findAllDownload(1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockDownloads);
    });
    // Тестирование, что метод findAllDownload выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllDownload').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllDownload(1)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода createDownload
  describe('createDownload', () => {
    // Тестирование, что метод createDownload успешно создаёт загрузку
    it('должен создавать загрузку', async () => {
      const mockDownloadInput = {
        userId: 1,
        songId: 1,
      };
      jest.spyOn(service, 'createDownload').mockResolvedValue(mockDownload);
      const result = await resolver.createDownload(mockDownloadInput);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockDownload);
    });
    // Тестирование, что метод createDownload выбрасывает ошибку, если пользователь или песня не найдены
    it('должен выбрасывать ошибку, если пользователь или песня не найдены', async () => {
      jest.spyOn(service, 'createDownload').mockRejectedValue(new NotFoundException('Пользователь или песня не найдены'));
      await expect(resolver.createDownload({ userId: 1, songId: 1 })).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода deleteDownload
  describe('deleteDownload', () => {
    // Тестирование, что метод deleteDownload успешно удаляет загрузку
    it('должен удалять загрузку', async () => {
      jest.spyOn(service, 'deleteDownload').mockResolvedValue(mockDownload);
      const result = await resolver.deleteDownload(1, 1);
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockDownload);
    });
    // Тестирование, что метод deleteDownload выбрасывает NotFoundException при удалении несуществующей загрузки
    it('должен выбрасывать NotFoundException при удалении несуществующей загрузки', async () => {
      jest.spyOn(service, 'deleteDownload').mockRejectedValue(new NotFoundException('Загрузка не найдена'));
      await expect(resolver.deleteDownload(1, 1)).rejects.toThrow(new NotFoundException('Загрузка не найдена'));
    });
  });
});