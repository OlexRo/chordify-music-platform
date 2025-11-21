// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { LikeSongResolver } from '../like-song.resolver';
// Сервис для работы с избранными песнями
import { LikeSongService } from '../like-song.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для LikeSongResolver
describe('LikeSongResolver', () => {

  // Переменная для экземпляра LikeSongResolver
  let resolver: LikeSongResolver;
  // Переменная для экземпляра LikeSongService
  let service: LikeSongService;

  // Мок-данные для списка избранных песен
  const mockLikeSongs = [
    {
      id: 1,
      userId: 1,
      songId: 1,
      flag: true,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    }
  ];

  // Мок-данные для одной избранной песни
  const mockLikeSong = {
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
        // Добавление LikeSongResolver в провайдеры
        LikeSongResolver,
        // Замена LikeSongService на мок-сервис
        LikeSongService,
        {
          provide: PrismaService,
          useValue: { likeSong: {
              findMany: jest.fn(), // Мок метода findMany для избранных песен
              findUnique: jest.fn(), // Мок метода findUnique для избранных песен
              create: jest.fn(), // Мок метода create для избранных песен
              delete: jest.fn(), // Мок метода delete для избранных песен
            }
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<LikeSongResolver>(LikeSongResolver);
    service = module.get<LikeSongService>(LikeSongService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllLikeSongs
  describe('findAllLikeSongs', () => {
    // Тестирование, что метод findAllLikeSongs возвращает список избранных песен
    it('должен возвращать список избранных песен', async () => {
      jest.spyOn(service, 'findAllLikeSongs').mockResolvedValue(mockLikeSongs);
      const result = await resolver.findAllLikeSongs(1);
      expect(result).toEqual(mockLikeSongs);
    });
    // Тестирование, что метод findAllLikeSongs выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllLikeSongs').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllLikeSongs(1)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода createLikeSong
  describe('createLikeSong', () => {
    // Тестирование, что метод createLikeSong успешно создаёт избранную песню
    it('должен создавать избранную песню', async () => {
      const mockCreateLikeSongInput = {
        userId: 1,
        songId: 1,
      };
      jest.spyOn(service, 'createLikeSong').mockResolvedValue(mockLikeSong);
      const result = await resolver.createLikeSong(mockCreateLikeSongInput);
      expect(result).toEqual(mockLikeSong);
    });
    // Тестирование, что метод createLikeSong выбрасывает ошибку при неудачном создании
    it('должен выбрасывать ошибку при неудачном создании', async () => {
      jest.spyOn(service, 'createLikeSong').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.createLikeSong({
        userId: 1,
        songId: 1,
      })).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода deleteLikeSong
  describe('deleteLikeSong', () => {
    // Тестирование, что метод deleteLikeSong успешно удаляет избранную песню
    it('должен удалять избранную песню', async () => {
      jest.spyOn(service, 'deleteLikeSong').mockResolvedValue(mockLikeSong);
      const result = await resolver.deleteLikeSong(1, 1);
      expect(result).toEqual(mockLikeSong);
    });
    // Тестирование, что метод deleteLikeSong выбрасывает NotFoundException при удалении несуществующей песни
    it('должен выбрасывать NotFoundException при удалении несуществующей песни', async () => {
      jest.spyOn(service, 'deleteLikeSong').mockRejectedValue(
        new NotFoundException('Избранная песня с userId 1 и songId 1 не найдена')
      );
      await expect(resolver.deleteLikeSong(1, 1)).rejects.toThrow(
        new NotFoundException('Избранная песня с userId 1 и songId 1 не найдена')
      );
    });
  });
});