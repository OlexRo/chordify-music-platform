// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { LikeAlbumService } from '../like-album.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии альбома или пользователя
import { NotFoundException } from '@nestjs/common';
// DTO для передачи данных при добавлении альбома в избранное
import { CreateLikeAlbumInput } from '../dto/create-like-album.input';

// Описание группы тестов для LikeAlbumService
describe('LikeAlbumService', () => {
  // Переменная для хранения экземпляра LikeAlbumService
  let service: LikeAlbumService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для избранного альбома
  const mockLikeAlbum = {
    id: 1,
    userId: 1,
    albumId: 1,
    flag: true,
  };

  // Мок-данные для пользователя
  const mockUser = {
    id: 1,
    userName: 'Пользователь',
  };

  // Мок-данные для альбома
  const mockAlbum = {
    id: 1,
    titleAlbum: 'Альбом 1',
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikeAlbumService,
        // Добавление LikeAlbumService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            likeAlbum: {
              findMany: jest.fn(), // Мок метода findMany для избранных альбомов
              findFirst: jest.fn(), // Мок метода findFirst для избранных альбомов
              create: jest.fn(), // Мок метода create для избранных альбомов
              delete: jest.fn(), // Мок метода delete для избранных альбомов
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
            album: {
              findUnique: jest.fn(), // Мок метода findUnique для альбомов
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<LikeAlbumService>(LikeAlbumService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис избранных альбомов определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllLikeAlbums
  describe('findAllLikeAlbums', () => {
    // Тестирование, что метод findAllLikeAlbums возвращает массив избранных альбомов
    it('должен возвращать массив избранных альбомов', async () => {
      jest.spyOn(prisma.likeAlbum, 'findMany').mockResolvedValue([mockLikeAlbum] as any);
      const result = await service.findAllLikeAlbums(1);
      expect(result).toEqual([mockLikeAlbum]);
      expect(prisma.likeAlbum.findMany).toHaveBeenCalledWith({
        where: { userId: 1, flag: true },
        include: {
          Album: {
            include: {
              Singer: true,
              Song: { include: { Genre: true } },
            },
          },
        },
      });
    });
    // Тестирование, что метод findAllLikeAlbums выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.likeAlbum, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllLikeAlbums(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода createLikeAlbum
  describe('createLikeAlbum', () => {
    // Тестирование, что метод createLikeAlbum создаёт избранный альбом
    it('должен создавать избранный альбом', async () => {
      const createLikeAlbumInput: CreateLikeAlbumInput = { userId: 1, albumId: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(mockAlbum as any);
      jest.spyOn(prisma.likeAlbum, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.likeAlbum, 'create').mockResolvedValue(mockLikeAlbum as any);
      const result = await service.createLikeAlbum(createLikeAlbumInput);
      expect(result).toEqual(mockLikeAlbum);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.album.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.likeAlbum.findFirst).toHaveBeenCalledWith({ where: { userId: 1, albumId: 1 } });
      expect(prisma.likeAlbum.create).toHaveBeenCalledWith({ data: { userId: 1, albumId: 1 } });
    });
    // Тестирование, что метод createLikeAlbum выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      const createLikeAlbumInput: CreateLikeAlbumInput = { userId: 1, albumId: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createLikeAlbum(createLikeAlbumInput)).rejects.toThrow(
        new NotFoundException(`Пользователь с id 1 не найден`),
      );
    });
    // Тестирование, что метод createLikeAlbum выбрасывает NotFoundException, если альбом не найден
    it('должен выбрасывать NotFoundException, если альбом не найден', async () => {
      const createLikeAlbumInput: CreateLikeAlbumInput = { userId: 1, albumId: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(null);

      await expect(service.createLikeAlbum(createLikeAlbumInput)).rejects.toThrow(
        new NotFoundException(`Альбом с id 1 не найден`),
      );
    });
    // Тестирование, что метод createLikeAlbum выбрасывает NotFoundException, если альбом уже в избранном
    it('должен выбрасывать NotFoundException, если альбом уже в избранном', async () => {
      const createLikeAlbumInput: CreateLikeAlbumInput = { userId: 1, albumId: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(mockAlbum as any);
      jest.spyOn(prisma.likeAlbum, 'findFirst').mockResolvedValue(mockLikeAlbum as any);
      await expect(service.createLikeAlbum(createLikeAlbumInput)).rejects.toThrow(
        new NotFoundException(`Альбом с id 1 уже добавлен в избранное у пользователя с id 1`),
      );
    });
  });

  // Группа тестов для метода deleteLikeAlbum
  describe('deleteLikeAlbum', () => {
    // Тестирование, что метод deleteLikeAlbum удаляет избранный альбом
    it('должен удалять избранный альбом', async () => {
      jest.spyOn(prisma.likeAlbum, 'findFirst').mockResolvedValue(mockLikeAlbum as any);
      jest.spyOn(prisma.likeAlbum, 'delete').mockResolvedValue(mockLikeAlbum as any);
      const result = await service.deleteLikeAlbum(1, 1);
      expect(result).toEqual(mockLikeAlbum);
      expect(prisma.likeAlbum.findFirst).toHaveBeenCalledWith({ where: { userId: 1, albumId: 1 } });
      expect(prisma.likeAlbum.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteLikeAlbum выбрасывает NotFoundException, если избранный альбом не найден
    it('должен выбрасывать NotFoundException, если избранный альбом не найден', async () => {
      jest.spyOn(prisma.likeAlbum, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteLikeAlbum(1, 1)).rejects.toThrow(
        new NotFoundException(`Альбом с id 1 не найден в избранном пользователя с id 1`),
      );
    });
  });
});