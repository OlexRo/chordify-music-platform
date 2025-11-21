// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { SongResolver } from '../song.resolver';
// Сервис для работы с песнями
import { SongService } from '../song.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';
// DTO для передачи данных при создании песни
import { CreateSongInput } from '../dto/create-song.input';
// DTO для передачи данных при обновлении песни
import { UpdateSongInput } from '../dto/update-song.input';

// Описание тестов для SongResolver
describe('SongResolver', () => {

  // Переменная для экземпляра SongResolver
  let resolver: SongResolver;
  // Переменная для экземпляра SongService
  let service: SongService;

  // Мок-данные для списка песен
  const mockSongs = [
    {
      id: 1,
      titleSong: 'Song 1',
      singerId: 1,
      genreId: 1,
      albumId: 1,
      isSingle: false,
      isMat: false,
      statusSong: false,
      photoPath: 'path/to/photo',
      songPath: 'path/to/song',
      releaseDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Мок-данные для одной песни
  const mockSong = {
    id: 1,
    titleSong: 'Song 1',
    singerId: 1,
    genreId: 1,
    albumId: 1,
    isSingle: false,
    isMat: false,
    statusSong: false,
    photoPath: 'path/to/photo',
    songPath: 'path/to/song',
    releaseDate: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление SongResolver в провайдеры
        SongResolver,
        // Замена SongService на мок-сервис
        SongService,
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
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      // Замена использования RoleGuard на мок-данные для тестов
      .overrideGuard(RoleGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<SongResolver>(SongResolver);
    service = module.get<SongService>(SongService);
  });
  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllSongs
  describe('findAllSongs', () => {
    // Тестирование, что метод findAllSongs возвращает список песен
    it('должен возвращать список песен', async () => {
      jest.spyOn(service, 'findAllSongs').mockResolvedValue(mockSongs);
      const result = await resolver.findAllSongs();
      expect(result).toEqual(mockSongs);
    });
    // Тестирование, что метод findAllSongs выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllSongs').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllSongs()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneSong
  describe('findOneSong', () => {
    // Тестирование, что метод findOneSong выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      jest.spyOn(service, 'findOneSong').mockRejectedValue(
        new NotFoundException('Песня с id 1 не найдена')
      );
      await expect(resolver.findOneSong(1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена')
      );
    });
  });

  // Описание тестов для метода createSong
  describe('createSong', () => {
    // Тестирование, что метод createSong успешно создаёт песню
    it('должен создавать песню', async () => {
      const mockCreateSongInput: CreateSongInput = {
        titleSong: 'Song 1',
        isMat: false,
        isSingle: false,
        statusSong: false,
        releaseDate: new Date(),
        photoPath: undefined,
        songPath: undefined,
      };
      jest.spyOn(service, 'createSong').mockResolvedValue(mockSong);
      const result = await resolver.createSong(1, 1, mockCreateSongInput, 1, undefined, undefined);
      expect(result).toEqual(mockSong);
    });
    // Тестирование, что метод createSong выбрасывает ошибку, если певец, жанр или альбом не найдены
    it('должен выбрасывать ошибку, если певец, жанр или альбом не найдены', async () => {
      jest.spyOn(service, 'createSong').mockRejectedValue(
        new NotFoundException('Певец, жанр или альбом не найдены'),
      );
      await expect(
        resolver.createSong(1, 1, {
          titleSong: 'Song 1',
          isMat: false,
          isSingle: false,
          statusSong: false,
          releaseDate: new Date(),
          photoPath: undefined,
          songPath: undefined,
        }, 1, undefined, undefined),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода updateSong
  describe('updateSong', () => {
    // Тестирование, что метод updateSong успешно обновляет песню
    it('должен обновить песню', async () => {
      const mockUpdateSongInput: UpdateSongInput = {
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
      jest.spyOn(service, 'updateSong').mockResolvedValue(mockSong);
      const result = await resolver.updateSong(1, 1, 1, mockUpdateSongInput, 1, undefined, undefined);
      expect(result).toEqual(mockSong);
    });
    // Тестирование, что метод updateSong выбрасывает NotFoundException при отсутствии песни
    it('должен выбрасывать NotFoundException при отсутствии песни', async () => {
      jest.spyOn(service, 'updateSong').mockRejectedValue(
        new NotFoundException('Песня с id 1 не найдена')
      );
      await expect(
        resolver.updateSong(1, 1, 1, {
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
        }, 1, undefined, undefined)
      ).rejects.toThrow(new NotFoundException('Песня с id 1 не найдена'));
    });
  });

  // Описание тестов для метода deleteSong
  describe('deleteSong', () => {
    // Тестирование, что метод deleteSong выбрасывает NotFoundException при удалении несуществующей песни
    it('должен выбрасывать NotFoundException при удалении несуществующей песни', async () => {
      jest.spyOn(service, 'deleteSong').mockRejectedValue(
        new NotFoundException('Песня с id 1 не найдена')
      );
      await expect(resolver.deleteSong(1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена')
      );
    });
  });

  // Описание тестов для метода createSongStatus
  describe('createSongStatus', () => {
    // Тестирование, что метод createSongStatus выбрасывает ошибку, если песня не найдена
    it('должен выбрасывать ошибку, если песня не найдена', async () => {
      jest.spyOn(service, 'createSongStatus').mockRejectedValue(
        new NotFoundException('Песня с id 1 не найдена')
      );
      await expect(resolver.createSongStatus(1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена')
      );
    });
  });
});