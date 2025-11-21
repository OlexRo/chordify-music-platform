// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { DislikeSongService } from '../dislike-song.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключения, которые выбрасываются при ошибках
import {
  NotFoundException,
  ConflictException
} from '@nestjs/common';

// Описание группы тестов для DislikeSongService
describe('DislikeSongService', () => {

  // Переменная для хранения экземпляра DislikeSongService
  let service: DislikeSongService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка не понравившихся песен
  const mockDislikeSongs = [
    {
      id: 1,
      userId: 1,
      songId: 1,
      flag: true,
      Song: {
        id: 1,
        title: 'Песня 1',
        Album: { id: 1, titleAlbum: 'Альбом 1' },
        Singer: { id: 1, name: 'Исполнитель 1' },
        Genre: { id: 1, name: 'Жанр 1' },
      },
    },
  ];

  // Мок-данные для одной не понравившейся песни
  const mockDislikeSong = {
    id: 1,
    userId: 1,
    songId: 1,
    flag: true,
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DislikeSongService,
        // Добавление DislikeSongService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            dislikeSong: {
              findMany: jest.fn(), // Мок метода findMany для не понравившихся песен
              findFirst: jest.fn(), // Мок метода findFirst для не понравившихся песен
              create: jest.fn(), // Мок метода create для не понравившихся песен
              delete: jest.fn(), // Мок метода delete для не понравившихся песен
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
            song: {
              findUnique: jest.fn(), // Мок метода findUnique для песен
            },
            likeSong: {
              deleteMany: jest.fn(), // Мок метода deleteMany для понравившихся песен
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<DislikeSongService>(DislikeSongService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис не понравившихся песен определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllDislikeSongs
  describe('findAllDislikeSongs', () => {
    // Тестирование, что метод findAllDislikeSongs возвращает массив не понравившихся песен
    it('должен возвращать массив не понравившихся песен', async () => {
      jest.spyOn(prisma.dislikeSong, 'findMany').mockResolvedValue(mockDislikeSongs as any);
      const result = await service.findAllDislikeSongs(1);
      expect(result).toEqual(mockDislikeSongs);
      expect(prisma.dislikeSong.findMany).toHaveBeenCalledWith({
        where: { userId: 1, flag: true },
        include: {
          Song: {
            include: {
              Album: true,
              Singer: true,
              Genre: true,
            },
          },
        },
      });
    });
    // Тестирование, что метод findAllDislikeSongs выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.dislikeSong, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllDislikeSongs(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода createDislikeSong
  describe('createDislikeSong', () => {
    // Тестирование, что метод createDislikeSong создаёт запись о не понравившейся песне
    it('должен создавать запись о не понравившейся песне', async () => {
      const mockUser = { id: 1 };
      const mockSong = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.dislikeSong, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.likeSong, 'deleteMany').mockResolvedValue({ count: 1 } as any);
      jest.spyOn(prisma.dislikeSong, 'create').mockResolvedValue(mockDislikeSong as any);
      const result = await service.createDislikeSong({ userId: 1, songId: 1 });
      expect(result).toEqual(mockDislikeSong);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.song.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.dislikeSong.findFirst).toHaveBeenCalledWith({ where: { userId: 1, songId: 1 } });
      expect(prisma.likeSong.deleteMany).toHaveBeenCalledWith({ where: { userId: 1, songId: 1 } });
      expect(prisma.dislikeSong.create).toHaveBeenCalledWith({ data: { userId: 1, songId: 1 } });
    });
    // Тестирование, что метод createDislikeSong выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createDislikeSong({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
    // Тестирование, что метод createDislikeSong выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      const mockUser = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.createDislikeSong({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена'),
      );
    });
    // Тестирование, что метод createDislikeSong выбрасывает ConflictException, если песня уже добавлена в "не нравится"
    it('должен выбрасывать ConflictException, если песня уже добавлена в "не нравится"', async () => {
      const mockUser = { id: 1 };
      const mockSong = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.dislikeSong, 'findFirst').mockResolvedValue(mockDislikeSong as any);
      await expect(service.createDislikeSong({ userId: 1, songId: 1 })).rejects.toThrow(
        new ConflictException('Песня с id 1 уже добавлена в не нравится у пользователя с id 1'),
      );
    });
  });

  // Группа тестов для метода deleteDislikeSong
  describe('deleteDislikeSong', () => {
    // Тестирование, что метод deleteDislikeSong удаляет запись о не понравившейся песне
    it('должен удалять запись о не понравившейся песне', async () => {
      jest.spyOn(prisma.dislikeSong, 'findFirst').mockResolvedValue(mockDislikeSong as any);
      jest.spyOn(prisma.dislikeSong, 'delete').mockResolvedValue(mockDislikeSong as any);
      const result = await service.deleteDislikeSong(1, 1);
      expect(result).toEqual(mockDislikeSong);
      expect(prisma.dislikeSong.findFirst).toHaveBeenCalledWith({ where: { userId: 1, songId: 1 } });
      expect(prisma.dislikeSong.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteDislikeSong выбрасывает NotFoundException, если запись не найдена
    it('должен выбрасывать NotFoundException, если запись не найдена', async () => {
      jest.spyOn(prisma.dislikeSong, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteDislikeSong(1, 1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена в не нравится у пользователя с id 1'),
      );
    });
  });
});