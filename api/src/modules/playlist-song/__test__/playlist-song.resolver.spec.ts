// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { PlaylistSongResolver } from '../playlist-song.resolver';
// Сервис для работы с песнями в плейлисте
import { PlaylistSongService } from '../playlist-song.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// DTO для передачи данных при добавлении песни в плейлист
import { CreatePlaylistSongInput } from '../dto/create-playlist-song.input';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для PlaylistSongResolver
describe('PlaylistSongResolver', () => {

  // Переменная для экземпляра PlaylistSongResolver
  let resolver: PlaylistSongResolver;
  // Переменная для экземпляра PlaylistSongService
  let service: PlaylistSongService;

  // Мок-данные для списка песен в плейлисте
  const mockPlaylistSongs = [
    {
      id: 1,
      playlistId: 1,
      songId: 1,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    },
    {
      id: 2,
      playlistId: 1,
      songId: 2,
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    }
  ];

  // Мок-данные для одной песни в плейлисте
  const mockPlaylistSong = {
    id: 1,
    playlistId: 1,
    songId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление PlaylistSongResolver в провайдеры
        PlaylistSongResolver,
        // Замена PlaylistSongService на мок-сервис
        {
          provide: PlaylistSongService,
          useValue: {
            findPlaylistSongs: jest.fn(), // Мок метода findPlaylistSongs
            createPlaylistSong: jest.fn(), // Мок метода createPlaylistSong
            deletePlaylistSong: jest.fn(), // Мок метода deletePlaylistSong
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<PlaylistSongResolver>(PlaylistSongResolver);
    service = module.get<PlaylistSongService>(PlaylistSongService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findPlaylistSongs
  describe('findPlaylistSongs', () => {
    // Тестирование, что метод findPlaylistSongs возвращает список песен в плейлисте
    it('должен возвращать список песен в плейлисте', async () => {
      jest.spyOn(service, 'findPlaylistSongs').mockResolvedValue(mockPlaylistSongs);
      const result = await resolver.findPlaylistSongs(1);
      expect(result).toEqual(mockPlaylistSongs);
    });
    // Тестирование, что метод findPlaylistSongs выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findPlaylistSongs').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findPlaylistSongs(1)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода createPlaylistSong
  describe('createPlaylistSong', () => {
    // Тестирование, что метод createPlaylistSong успешно создаёт запись о песне в плейлисте
    it('должен создавать запись о песне в плейлисте', async () => {
      const mockPlaylistSongInput: CreatePlaylistSongInput = {
        playlistId: 1,
        songId: 1,
      };
      jest.spyOn(service, 'createPlaylistSong').mockResolvedValue(mockPlaylistSong);
      const result = await resolver.createPlaylistSong(mockPlaylistSongInput);
      expect(result).toEqual(mockPlaylistSong);
    });
    // Тестирование, что метод createPlaylistSong выбрасывает ошибку при неудачном создании
    it('должен выбрасывать ошибку при неудачном создании', async () => {
      const mockPlaylistSongInput: CreatePlaylistSongInput = {
        playlistId: 1,
        songId: 1,
      };
      jest.spyOn(service, 'createPlaylistSong').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.createPlaylistSong(mockPlaylistSongInput)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода deleteLikeSong
  describe('deleteLikeSong', () => {
    // Тестирование, что метод deleteLikeSong успешно удаляет запись о песне из плейлиста
    it('должен удалять запись о песне из плейлиста', async () => {
      jest.spyOn(service, 'deletePlaylistSong').mockResolvedValue(mockPlaylistSong);
      const result = await resolver.deleteLikeSong(1, 1);
      expect(result).toEqual(mockPlaylistSong);
    });
    // Тестирование, что метод deleteLikeSong выбрасывает NotFoundException при удалении несуществующей записи
    it('должен выбрасывать NotFoundException при удалении несуществующей записи', async () => {
      jest.spyOn(service, 'deletePlaylistSong').mockRejectedValue(
        new NotFoundException('Запись с songId 1 и playlistId 1 не найдена')
      );
      await expect(resolver.deleteLikeSong(1, 1)).rejects.toThrow(
        new NotFoundException('Запись с songId 1 и playlistId 1 не найдена')
      );
    });
  });
});