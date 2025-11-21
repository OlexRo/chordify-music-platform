// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { PlaylistSongService } from '../playlist-song.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Модель PlaylistSong из Prisma
import { PlaylistSong } from '@prisma/client';
// Исключение, которое выбрасывается при отсутствии песни или плейлиста
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для PlaylistSongService
describe('PlaylistSongService', () => {

  // Переменная для хранения экземпляра PlaylistSongService
  let service: PlaylistSongService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для песни
  const mockSong = {
    id: 1,
    titleSong: 'Песня 1',
    isSingle: true,
    isMat: false,
    statusSong: true,
    photoPath: '/upload/playlist-song/playlist-song-photo1.jpg',
    songPath: '/upload/playlist-file/playlist-file-photo1.jpg',
    releaseDate: new Date(),
    singerId: 1,
    albumId: 1,
    genreId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Мок-данные для песни в плейлисте
  const mockPlaylistSong = {
    id: 1,
    songId: 1,
    playlistId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlaylistSongService,
        // Добавление PlaylistSongService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            playlistSong: {
              findMany: jest.fn(), // Мок метода findMany для песен в плейлисте
              create: jest.fn(), // Мок метода create для песен в плейлисте
              findFirst: jest.fn(), // Мок метода findFirst для песен в плейлисте
              delete: jest.fn(), // Мок метода delete для песен в плейлисте
            },
            song: {
              findUnique: jest.fn(), // Мок метода findUnique для песен
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<PlaylistSongService>(PlaylistSongService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис песен в плейлисте определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findPlaylistSongs
  describe('findPlaylistSongs', () => {
    // Тестирование, что метод findPlaylistSongs возвращает массив песен плейлиста
    it('должен возвращать массив песен плейлиста', async () => {
      const playlistId = 1;
      const mockPlaylistSongs: PlaylistSong[] = [mockPlaylistSong];
      jest.spyOn(prisma.playlistSong, 'findMany').mockResolvedValue(mockPlaylistSongs);
      const result = await service.findPlaylistSongs(playlistId);
      expect(result).toEqual(mockPlaylistSongs);
      expect(prisma.playlistSong.findMany).toHaveBeenCalledWith({ where: { id: playlistId } });
    });
    // Тестирование, что метод findPlaylistSongs выбрасывает NotFoundException, если песни плейлиста не найдены
    it('должен выбрасывать NotFoundException, если песни плейлиста не найдены', async () => {
      const playlistId = 1;
      jest.spyOn(prisma.playlistSong, 'findMany').mockRejectedValue(new NotFoundException());
      await expect(service.findPlaylistSongs(playlistId)).rejects.toThrow(NotFoundException);
    });
  });

  // Группа тестов для метода createPlaylistSong
  describe('createPlaylistSong', () => {
    // Тестирование, что метод createPlaylistSong создаёт новую песню плейлиста
    it('должен создавать новую песню плейлиста', async () => {
      const createPlaylistSongInput = { songId: 1, playlistId: 1 };
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong);
      jest.spyOn(prisma.playlistSong, 'create').mockResolvedValue(mockPlaylistSong);
      const result = await service.createPlaylistSong(createPlaylistSongInput);
      expect(result).toEqual(mockPlaylistSong);
      expect(prisma.playlistSong.create).toHaveBeenCalledWith({ data: createPlaylistSongInput });
    });
    // Тестирование, что метод createPlaylistSong выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      const createPlaylistSongInput = { songId: 1, playlistId: 1 };
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.createPlaylistSong(createPlaylistSongInput)).rejects.toThrow(NotFoundException);
    });
    // Тестирование, что метод createPlaylistSong выбрасывает NotFoundException, если плейлист не найден
    it('должен выбрасывать NotFoundException, если плейлист не найден', async () => {
      const createPlaylistSongInput = { songId: 1, playlistId: 1 };
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong);
      jest.spyOn(prisma.playlistSong, 'create').mockRejectedValue(new NotFoundException());
      await expect(service.createPlaylistSong(createPlaylistSongInput)).rejects.toThrow(NotFoundException);
    });
  });

  // Группа тестов для метода deletePlaylistSong
  describe('deletePlaylistSong', () => {
    // Тестирование, что метод deletePlaylistSong удаляет песню плейлиста
    it('должен удалять песню плейлиста', async () => {
      const songId = 1;
      const playlistId = 1;
      jest.spyOn(prisma.playlistSong, 'findFirst').mockResolvedValue(mockPlaylistSong);
      jest.spyOn(prisma.playlistSong, 'delete').mockResolvedValue(mockPlaylistSong);
      const result = await service.deletePlaylistSong(songId, playlistId);
      expect(result).toEqual(mockPlaylistSong);
      expect(prisma.playlistSong.delete).toHaveBeenCalledWith({ where: { id: mockPlaylistSong.id } });
    });
    // Тестирование, что метод deletePlaylistSong выбрасывает NotFoundException, если песня плейлиста не найдена
    it('должен выбрасывать NotFoundException, если песня плейлиста не найдена', async () => {
      const songId = 1;
      const playlistId = 1;
      jest.spyOn(prisma.playlistSong, 'findFirst').mockResolvedValue(null);
      await expect(service.deletePlaylistSong(songId, playlistId)).rejects.toThrow(NotFoundException);
    });
  });
});