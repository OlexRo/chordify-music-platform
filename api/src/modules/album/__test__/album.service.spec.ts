// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing'
// Сервис, который будет тестироваться
import { AlbumService } from '../album.service'
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service'
// Исключение, которое выбрасывается при отсутствии альбома
import { NotFoundException } from '@nestjs/common'

// Описание группы тестов для AlbumService
describe('AlbumService', () => {

  // Переменная для хранения экземпляра AlbumService
  let service: AlbumService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка альбомов
  const mockAlbums = [
    {
      id: 1,
      titleAlbum: 'Альбом 1',
      statusAlbum: true
    }
  ];

  // Мок-данные для одного альбома
  const mockAlbum = {
    id: 1,
    titleAlbum: 'Альбом 1'
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlbumService,
        // Добавление AlbumService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            album: {
              findMany: jest.fn(), // Мок метода findMany для альбомов
              findUnique: jest.fn(), // Мок метода findUnique для альбомов
              create: jest.fn(), // Мок метода create для альбомов
              update: jest.fn(), // Мок метода update для альбомов
              delete: jest.fn(), // Мок метода delete для альбомов
            },
            singer: {
              findUnique: jest.fn(), // Мок метода findUnique для певцов
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<AlbumService>(AlbumService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис альбомов определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllAlbums
  describe('findAllAlbums', () => {
    // Тестирование, что метод findAllAlbums возвращает массив альбомов
    it('должен возвращать массив альбомов', async () => {
      jest.spyOn(prisma.album, 'findMany').mockResolvedValue(mockAlbums as any);
      const result = await service.findAllAlbums();
      expect(result).toEqual(mockAlbums);
      expect(prisma.album.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllAlbums выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.album, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllAlbums()).rejects.toThrow('Неизвестная ошибка: Ошибка');
    });
  });

  // Группа тестов для метода findOneAlbum
  describe('findOneAlbum', () => {
    it('должен возвращать альбом по id', async () => {
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(mockAlbum as any);
      const result = await service.findOneAlbum(1);
      expect(result).toEqual(mockAlbum);
      expect(prisma.album.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          Singer: { include: { User: true } },
          Song: true,
        },
      });
    });
    // Тестирование, что метод findOneAlbum выбрасывает NotFoundException, если альбом не найден
    it('должен выбрасывать NotFoundException, если альбом не найден', async () => {
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneAlbum(1)).rejects.toThrow(
        new NotFoundException('Альбом с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода createAlbum
  describe('createAlbum', () => {
    // Тестирование, что метод createAlbum создаёт альбом
    it('должен создавать альбом', async () => {
      // Мок-данные для певца
      const mockSinger = { id: 1 };
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.album, 'create').mockResolvedValue(mockAlbum as any);
      const result = await service.createAlbum(1, {
        titleAlbum: 'Новый альбом',
        statusAlbum: false,
        releaseDate: new Date(),
      }, undefined);
      expect(result).toEqual(mockAlbum); // Проверяем результат
      expect(prisma.singer.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.album.create).toHaveBeenCalledWith({
        data: {
          titleAlbum: 'Новый альбом',
          singerId: 1,
          photoPath: undefined,
          statusAlbum: false,
          releaseDate: expect.any(Date),
        },
      });
    });
    // Тестирование, что метод createAlbum выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(
        service.createAlbum(1, {
          titleAlbum: 'Новый альбом',
          statusAlbum: false,
          releaseDate: new Date(),
        }, undefined)
      ).rejects.toThrow(
        new NotFoundException('Альбом с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода deleteAlbum
  describe('deleteAlbum', () => {
    // Тестирование, что метод deleteAlbum удаляет альбом
    it('должен удалять альбом', async () => {
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(mockAlbum as any);
      jest.spyOn(prisma.album, 'delete').mockResolvedValue(mockAlbum as any);
      const result = await service.deleteAlbum(1);
      expect(result).toEqual(mockAlbum);
      expect(prisma.album.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteAlbum выбрасывает NotFoundException, если альбом не найден
    it('должен выбрасывать NotFoundException, если альбом не найден', async () => {
      jest.spyOn(prisma.album, 'findUnique').mockResolvedValue(null);
      await expect(service.deleteAlbum(1)).rejects.toThrow(
        new NotFoundException('Альбом с id 1 не найден'),
      );
    });
  });
});
