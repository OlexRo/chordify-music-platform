// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов, связанных с плейлистами
import { PlaylistResolver } from '../playlist.resolver';
// Сервис для работы с плейлистами
import { PlaylistService } from '../playlist.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей пользователя
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';
// Перечисление статусов плейлиста
import { PlaylistStatus } from '../entities/playlist.entity';

// Описание тестов для PlaylistResolver
describe('PlaylistResolver', () => {

  // Переменная для экземпляра PlaylistResolver
  let resolver: PlaylistResolver;
  // Переменная для экземпляра PlaylistService
  let service: PlaylistService;

  // Мок-данные для списка плейлистов
  const mockPlaylists = [
    {
      id: 1,
      titlePlaylist: 'Плейлист 1',
      descriptionPlaylist: 'Описание плейлиста 1',
      statusPlaylist: PlaylistStatus.private,
      userId: 1,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    },
  ];

  // Мок-данные для одного плейлиста
  const mockPlaylist = {
    id: 1,
    titlePlaylist: 'Плейлист 1',
    descriptionPlaylist: 'Описание плейлиста 1',
    statusPlaylist: PlaylistStatus.private,
    userId: 1,
    createdAt: new Date('2024-01-01T10:00:00Z'),
    updatedAt: new Date('2024-01-01T10:00:00Z'),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление PlaylistResolver в провайдеры
        PlaylistResolver,
        // Добавление PlaylistService в провайдеры
        PlaylistService,
        {
          provide: PrismaService,
          useValue: {
            playlist: {
              findMany: jest.fn(), // Мок метода findMany для плейлистов
              findUnique: jest.fn(), // Мок метода findUnique для плейлистов
              create: jest.fn(), // Мок метода create для плейлистов
              update: jest.fn(), // Мок метода update для плейлистов
              delete: jest.fn(), // Мок метода delete для плейлистов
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
    resolver = module.get<PlaylistResolver>(PlaylistResolver);
    service = module.get<PlaylistService>(PlaylistService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllPlaylist
  describe('findAllPlaylist', () => {
    // Тестирование, что метод findAllPlaylist возвращает список плейлистов
    it('должен возвращать список плейлистов', async () => {
      jest.spyOn(service, 'findAllPlaylist').mockResolvedValue(mockPlaylists);
      const result = await resolver.findAllPlaylist();
      expect(result).toEqual(mockPlaylists);
    });
    // Тестирование, что метод findAllPlaylist выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllPlaylist').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllPlaylist()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findPlaylist
  describe('findPlaylist', () => {
    // Тестирование, что метод findPlaylist возвращает плейлист по ID
    it('должен возвращать плейлист по ID', async () => {
      jest.spyOn(service, 'findPlaylist').mockResolvedValue(mockPlaylist);
      const result = await resolver.findPlaylist(1, 1, 1);
      expect(result).toEqual(mockPlaylist);
    });
    // Тестирование, что метод findPlaylist выбрасывает NotFoundException, если плейлист не найден
    it('должен выбрасывать NotFoundException, если плейлист не найден', async () => {
      jest.spyOn(service, 'findPlaylist').mockRejectedValue(
        new NotFoundException('Плейлист с id 1 не найден'),
      );
      await expect(resolver.findPlaylist(1, 1, 1)).rejects.toThrow(
        new NotFoundException('Плейлист с id 1 не найден'),
      );
    });
  });

  // Описание тестов для метода createPlaylist
  describe('createPlaylist', () => {
    // Тестирование, что метод createPlaylist успешно создаёт плейлист
    it('должен создавать плейлист', async () => {
      const mockPlaylistInput = {
        titlePlaylist: 'Новый плейлист',
        statusPlaylist: PlaylistStatus.public,
        userId: 1,
      };
      jest.spyOn(service, 'createPlaylist').mockResolvedValue(mockPlaylist);
      const result = await resolver.createPlaylist(1, mockPlaylistInput);
      expect(result).toEqual(mockPlaylist);
    });
    // Тестирование, что метод createPlaylist выбрасывает ошибку, если пользователь не найден
    it('должен выбрасывать ошибку, если пользователь не найден', async () => {
      jest.spyOn(service, 'createPlaylist').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
      await expect(
        resolver.createPlaylist(1, {
          titlePlaylist: 'Новый плейлист',
          statusPlaylist: PlaylistStatus.public,
          userId: 1,
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода updatePlaylist
  describe('updatePlaylist', () => {
    // Тестирование, что метод updatePlaylist успешно обновляет плейлист
    it('должен обновить плейлист', async () => {
      jest.spyOn(service, 'updatePlaylist').mockResolvedValue(mockPlaylist);
      const result = await resolver.updatePlaylist(1, {
        titlePlaylist: 'Новый плейлист',
        statusPlaylist: PlaylistStatus.public,
      });
      expect(result).toEqual(mockPlaylist);
    });
    // Тестирование, что метод updatePlaylist выбрасывает NotFoundException при отсутствии плейлиста
    it('должен выбрасывать NotFoundException при отсутствии плейлиста', async () => {
      jest.spyOn(service, 'updatePlaylist').mockRejectedValue(
        new NotFoundException('Плейлист с id 1 не найден'),
      );
      await expect(
        resolver.updatePlaylist(1, {
          titlePlaylist: 'Новый плейлист',
          statusPlaylist: PlaylistStatus.public,
        }),
      ).rejects.toThrow(new NotFoundException('Плейлист с id 1 не найден'));
    });
  });

  // Описание тестов для метода deletePlaylist
  describe('deletePlaylist', () => {
    // Тестирование, что метод deletePlaylist выбрасывает NotFoundException при удалении несуществующего плейлиста
    it('должен выбрасывать NotFoundException при удалении несуществующего плейлиста', async () => {
      jest.spyOn(service, 'deletePlaylist').mockRejectedValue(
        new NotFoundException('Плейлист с id 1 не найден'),
      );
      await expect(resolver.deletePlaylist(1)).rejects.toThrow(
        new NotFoundException('Плейлист с id 1 не найден'),
      );
    });
  });
});