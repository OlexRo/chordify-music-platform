// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { LikeSongService } from '../like-song.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии песни или пользователя
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для LikeSongService
describe('LikeSongService', () => {

  // Переменная для хранения экземпляра LikeSongService
  let service: LikeSongService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка избранных песен
  const mockLikeSongs = [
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
        Genre: { id: 1, name: 'Жанр 1' }
      }
    }
  ];

  // Мок-данные для одной избранной песни
  const mockLikeSong = {
    id: 1,
    userId: 1,
    songId: 1,
    flag: true
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikeSongService,
        // Добавление LikeSongService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            likeSong: {
              findMany: jest.fn(), // Мок метода findMany для избранных песен
              findFirst: jest.fn(), // Мок метода findFirst для избранных песен
              create: jest.fn(), // Мок метода create для избранных песен
              delete: jest.fn(), // Мок метода delete для избранных песен
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
            song: {
              findUnique: jest.fn(), // Мок метода findUnique для песен
            },
            dislikeSong: {
              deleteMany: jest.fn(), // Мок метода deleteMany для удаления из списка дизлайков
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<LikeSongService>(LikeSongService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис избранных песен определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllLikeSongs
  describe('findAllLikeSongs', () => {
    // Тестирование, что метод findAllLikeSongs возвращает массив избранных песен
    it('должен возвращать массив избранных песен', async () => {
      jest.spyOn(prisma.likeSong, 'findMany').mockResolvedValue(mockLikeSongs as any);
      const result = await service.findAllLikeSongs(1);
      expect(result).toEqual(mockLikeSongs);
      expect(prisma.likeSong.findMany).toHaveBeenCalledWith({
        where: { userId: 1, flag: true },
        include: { Song: { include: { Album: true, Singer: true, Genre: true } } }
      });
      expect(prisma.likeSong.findMany).toHaveBeenCalledTimes(1);
    });

    // Тестирование, что метод findAllLikeSongs выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.likeSong, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllLikeSongs(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода createLikeSong
  describe('createLikeSong', () => {
    // Тестирование, что метод createLikeSong добавляет песню в избранное
    it('должен добавлять песню в избранное', async () => {
      const mockUser = { id: 1 };
      const mockSong = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.likeSong, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.dislikeSong, 'deleteMany').mockResolvedValue({ count: 1 } as any);
      jest.spyOn(prisma.likeSong, 'create').mockResolvedValue(mockLikeSong as any);
      const result = await service.createLikeSong({ userId: 1, songId: 1 });
      expect(result).toEqual(mockLikeSong);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.song.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.likeSong.findFirst).toHaveBeenCalledWith({ where: { userId: 1, songId: 1 } });
      expect(prisma.dislikeSong.deleteMany).toHaveBeenCalledWith({ where: { userId: 1, songId: 1 } });
      expect(prisma.likeSong.create).toHaveBeenCalledWith({ data: { userId: 1, songId: 1 } });
    });
    // Тестирование, что метод createLikeSong выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createLikeSong({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден')
      );
    });
    // Тестирование, что метод createLikeSong выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.createLikeSong({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена')
      );
    });
    // Тестирование, что метод createLikeSong выбрасывает NotFoundException, если песня уже в избранном
    it('должен выбрасывать NotFoundException, если песня уже в избранном', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.likeSong, 'findFirst').mockResolvedValue(mockLikeSong as any);
      await expect(service.createLikeSong({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Песня с id 1 уже добавлена в избранное у пользователя с id 1')
      );
    });
  });

  // Группа тестов для метода deleteLikeSong
  describe('deleteLikeSong', () => {
    // Тестирование, что метод deleteLikeSong удаляет песню из избранного
    it('должен удалять песню из избранного', async () => {
      jest.spyOn(prisma.likeSong, 'findFirst').mockResolvedValue(mockLikeSong as any);
      jest.spyOn(prisma.likeSong, 'delete').mockResolvedValue(mockLikeSong as any);
      const result = await service.deleteLikeSong(1, 1);
      expect(result).toEqual(mockLikeSong);
      expect(prisma.likeSong.findFirst).toHaveBeenCalledWith({ where: { userId: 1, songId: 1 } });
      expect(prisma.likeSong.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteLikeSong выбрасывает NotFoundException, если песня не найдена в избранном
    it('должен выбрасывать NotFoundException, если песня не найдена в избранном', async () => {
      jest.spyOn(prisma.likeSong, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteLikeSong(1, 1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена в избранном у пользователя с id 1')
      );
    });
  });
});