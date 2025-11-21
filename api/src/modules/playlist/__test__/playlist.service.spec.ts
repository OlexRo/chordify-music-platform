// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { PlaylistService } from '../playlist.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии плейлиста
import { NotFoundException } from '@nestjs/common';
// DTO для передачи данных при создании плейлиста
import { CreatePlaylistInput } from '../dto/create-playlist.input';
// DTO для передачи данных при обновлении плейлиста
import { UpdatePlaylistInput } from '../dto/update-playlist.input';
import { PlaylistStatus } from '../entities/playlist.entity';

// Описание группы тестов для PlaylistService
describe('PlaylistService', () => {
  // Переменная для хранения экземпляра PlaylistService
  let service: PlaylistService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка плейлистов
  const mockPlaylists = [
    {
      id: 1,
      titlePlaylist: 'Обновленный плейлист',
      statusPlaylist: PlaylistStatus.private,
      userId: 1,
      songId: 1,
    },
  ];

  // Мок-данные для одного плейлиста
  const mockPlaylist = {
    id: 1,
    titlePlaylist: 'Обновленный плейлист',
    statusPlaylist: PlaylistStatus.private,
    userId: 1,
    songId: 1,
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlaylistService,
        // Добавление PlaylistService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            playlist: {
              findMany: jest.fn(), // Мок метода findMany для плейлистов
              findUnique: jest.fn(), // Мок метода findUnique для плейлистов
              findFirst: jest.fn(), // Мок метода findFirst для плейлистов
              create: jest.fn(), // Мок метода create для плейлистов
              update: jest.fn(), // Мок метода update для плейлистов
              delete: jest.fn(), // Мок метода delete для плейлистов
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
            song: {
              findUnique: jest.fn(), // Мок метода findUnique для песен
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<PlaylistService>(PlaylistService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис плейлистов определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllPlaylist
  describe('findAllPlaylist', () => {
    // Тестирование, что метод findAllPlaylist возвращает массив плейлистов
    it('должен возвращать массив плейлистов', async () => {
      jest.spyOn(prisma.playlist, 'findMany').mockResolvedValue(mockPlaylists as any);
      const result = await service.findAllPlaylist();
      expect(result).toEqual(mockPlaylists);
      expect(prisma.playlist.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllPlaylist выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.playlist, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllPlaylist()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findPlaylist
  describe('findPlaylist', () => {
    // Тестирование, что метод findPlaylist возвращает плейлист по id
    it('должен возвращать плейлист по id', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.playlist, 'findFirst').mockResolvedValue(mockPlaylist as any);
      const result = await service.findPlaylist(1, 1, 1);
      expect(result).toEqual(mockPlaylist);
      expect(prisma.playlist.findFirst).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод findPlaylist выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.findPlaylist(1, 1, 1)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найдена'),
      );
    });
    // Тестирование, что метод findPlaylist выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.findPlaylist(1, 1, 1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена'),
      );
    });
    // Тестирование, что метод findPlaylist выбрасывает NotFoundException, если плейлист не найден
    it('должен выбрасывать NotFoundException, если плейлист не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.playlist, 'findFirst').mockResolvedValue(null);
      await expect(service.findPlaylist(1, 1, 1)).rejects.toThrow(
        new NotFoundException('Плейлист с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода createPlaylist
  describe('createPlaylist', () => {
    // Тестирование, что метод createPlaylist создаёт плейлист
    it('должен создавать плейлист', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.playlist, 'create').mockResolvedValue(mockPlaylist as any);
      const result = await service.createPlaylist(1, {
        titlePlaylist: 'Обновленный плейлист',
        statusPlaylist: PlaylistStatus.private
      } as CreatePlaylistInput);
      expect(result).toEqual(mockPlaylist);
      expect(prisma.playlist.create).toHaveBeenCalledWith({
        data: {
          titlePlaylist: 'Обновленный плейлист',
          statusPlaylist: PlaylistStatus.private
        },
      });
    });
    // Тестирование, что метод createPlaylist выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createPlaylist(1, { userId: 1 } as CreatePlaylistInput)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найдена'),
      );
    });
  });

  // Группа тестов для метода updatePlaylist
  describe('updatePlaylist', () => {
    // Тестирование, что метод updatePlaylist обновляет плейлист
    it('должен обновлять плейлист', async () => {
      jest.spyOn(prisma.playlist, 'findUnique').mockResolvedValue(mockPlaylist as any);
      jest.spyOn(prisma.playlist, 'update').mockResolvedValue(mockPlaylist as any);
      const result = await service.updatePlaylist(1, {
        titlePlaylist: 'Обновленный плейлист',
        statusPlaylist: PlaylistStatus.private
      } as UpdatePlaylistInput);
      expect(result).toEqual(mockPlaylist);
      expect(prisma.playlist.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          titlePlaylist: 'Обновленный плейлист',
          statusPlaylist: PlaylistStatus.private
        },
      });
    });
    // Тестирование, что метод updatePlaylist выбрасывает NotFoundException, если плейлист не найден
    it('должен выбрасывать NotFoundException, если плейлист не найден', async () => {
      jest.spyOn(prisma.playlist, 'findUnique').mockResolvedValue(null);
      await expect(service.updatePlaylist(1, {
        titlePlaylist: 'Обновленный плейлист',
        statusPlaylist: PlaylistStatus.private
      } as UpdatePlaylistInput)).rejects.toThrow(
        new NotFoundException('Плейлист с id 1 не найдена'),
      );
    });
  });

  // Группа тестов для метода deletePlaylist
  describe('deletePlaylist', () => {
    // Тестирование, что метод deletePlaylist удаляет плейлист
    it('должен удалять плейлист', async () => {
      jest.spyOn(prisma.playlist, 'findUnique').mockResolvedValue(mockPlaylist as any);
      jest.spyOn(prisma.playlist, 'delete').mockResolvedValue(mockPlaylist as any);
      const result = await service.deletePlaylist(1);
      expect(result).toEqual(mockPlaylist);
      expect(prisma.playlist.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deletePlaylist выбрасывает NotFoundException, если плейлист не найден
    it('должен выбрасывать NotFoundException, если плейлист не найден', async () => {
      jest.spyOn(prisma.playlist, 'findUnique').mockResolvedValue(null);
      await expect(service.deletePlaylist(1)).rejects.toThrow(
        new NotFoundException('Плейлист с id 1 не найден'),
      );
    });
  });
});