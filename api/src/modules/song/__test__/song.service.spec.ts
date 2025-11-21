// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { SongService } from '../song.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии песни
import { NotFoundException } from '@nestjs/common';
// DTO для создания и обновления песни
import { CreateSongInput } from '../dto/create-song.input';
import { UpdateSongInput } from '../dto/update-song.input';

// Описание группы тестов для SongService
describe('SongService', () => {
  // Переменная для хранения экземпляра SongService
  let service: SongService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка песен
  const mockSongs = [
    {
      id: 1,
      title: 'Song 1',
      singerId: 1,
      genreId: 1,
      albumId: 1,
      isSingle: false,
      isMat: false,
      photoPath: 'path/to/photo',
      songPath: 'path/to/song',
    },
  ];

  // Мок-данные для одной песни
  const mockSong = {
    id: 1,
    title: 'Song 1',
    singerId: 1,
    genreId: 1,
    albumId: 1,
    isSingle: false,
    isMat: false,
    photoPath: 'path/to/photo',
    songPath: 'path/to/song',
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SongService,
        // Добавление SongService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            song: {
              findMany: jest.fn(), // Мок метода findMany для песен
              findUnique: jest.fn(), // Мок метода findUnique для песен
              create: jest.fn(), // Мок метода create для песен
              update: jest.fn(), // Мок метода update для песен
              delete: jest.fn(), // Мок метода delete для песен
            },
            singer: {
              findUnique: jest.fn(), // Мок метода findUnique для певцов
            },
            genre: {
              findUnique: jest.fn(), // Мок метода findUnique для жанров
            },
            album: {
              findUnique: jest.fn(), // Мок метода findUnique для альбомов
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<SongService>(SongService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис песен определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllSongs
  describe('findAllSongs', () => {
    // Тестирование, что метод findAllSongs возвращает массив песен
    it('должен возвращать массив песен', async () => {
      jest.spyOn(prisma.song, 'findMany').mockResolvedValue(mockSongs as any);
      const result = await service.findAllSongs();
      expect(result).toEqual(mockSongs);
      expect(prisma.song.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllSongs выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.song, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllSongs()).rejects.toThrow('Неизвестная ошибка: Ошибка');
    });
  });

  // Группа тестов для метода findOneSong
  describe('findOneSong', () => {
    // Тестирование, что метод findOneSong возвращает песню по id
    it('должен возвращать песню по id', async () => {
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      const result = await service.findOneSong(1);
      expect(result).toEqual(mockSong);
      expect(prisma.song.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { Album: true, Singer: true, Genre: true },
      });
    });
    // Тестирование, что метод findOneSong выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneSong(1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода createSong
  describe('createSong', () => {
    // Тестирование, что метод createSong создаёт песню
    it('должен создавать песню', async () => {
      // Мок-данные для певца, жанра и альбома
      const mockSinger = { id: 1 };
      const mockGenre = { id: 1 };
      const mockAlbum = { id: 1 };
      const createSongInput: CreateSongInput = {
        titleSong: 'Song 1',
        isMat: false,
        isSingle: false,
        statusSong: false,
        releaseDate: new Date(),
        photoPath: undefined,
        songPath: undefined,
      };

      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(mockGenre as any);
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(mockAlbum as any);
      jest.spyOn(prisma.song, 'create').mockResolvedValue(mockSong as any);
      const result = await service.createSong(1, 1, createSongInput, 1, undefined, undefined);
      expect(result).toEqual(mockSong);
      expect(prisma.singer.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.genre.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.album.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.song.create).toHaveBeenCalledWith({
        data: {
          singerId: 1,
          genreId: 1,
          titleSong: 'Song 1',
          albumId: 1,
          isSingle: false,
          isMat: false,
          statusSong: false,
          releaseDate: expect.any(Date),
          photoPath: null,
          songPath: null,
        },
      });
    });
  });

  // Группа тестов для метода updateSong
  describe('updateSong', () => {
    // Тестирование, что метод updateSong обновляет песню
    it('должен обновлять песню', async () => {
      // Мок-данные для певца, жанра и альбома
      const mockSinger = { id: 1 };
      const mockGenre = { id: 1 };
      const mockAlbum = { id: 1 };
      const updateSongInput: UpdateSongInput = {
        titleSong: 'Updated Song 1',
        isMat: true,
        isSingle: false,
        statusSong: true,
        photoPath: 'path/to/photo',
        songPath: 'path/to/song',
        releaseDate: new Date(),
        singerId: 1,
        genreId: 1,
        albumId: 1,
      };
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(mockGenre as any);
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(mockAlbum as any);
      jest.spyOn(prisma.song, 'update').mockResolvedValue(mockSong as any);
      const result = await service.updateSong(1, 1, 1, updateSongInput, 1, undefined, undefined);
      expect(result).toEqual(mockSong);
      expect(prisma.song.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          singerId: 1,
          genreId: 1,
          albumId: 1,
          isSingle: false,
          isMat: true,
          statusSong: true,
          photoPath: 'path/to/photo',
          songPath: 'path/to/song',
          releaseDate: expect.any(Date),
          titleSong: 'Updated Song 1',
        },
      });
    });
  });

  // Группа тестов для метода deleteSong
  describe('deleteSong', () => {
    // Тестирование, что метод deleteSong удаляет песню
    it('должен удалять песню', async () => {
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.song, 'delete').mockResolvedValue(mockSong as any);
      const result = await service.deleteSong(1);
      expect(result).toEqual(mockSong);
      expect(prisma.song.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteSong выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.deleteSong(1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена'),
      );
    });
  });

  // Группа тестов для метода createSongStatus
  describe('createSongStatus', () => {
    // Тестирование, что метод createSongStatus изменяет статус песни
    it('должен изменять статус песни', async () => {
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.song, 'update').mockResolvedValue({ ...mockSong, statusSong: true } as any);
      const result = await service.createSongStatus(1);
      expect(result.statusSong).toBe(true);
      expect(prisma.song.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { statusSong: true },
      });
    });
    // Тестирование, что метод createSongStatus выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.createSongStatus(1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена'),
      );
    });
  });
});