// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { DownloadService } from '../download.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии записи
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для DownloadService
describe('DownloadService', () => {
  // Переменная для хранения экземпляра DownloadService
  let service: DownloadService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка скаченных песен
  const mockDownloads = [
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

  // Мок-данные для одной записи о скачивании
  const mockDownload = {
    id: 1,
    userId: 1,
    songId: 1,
    flag: true,
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DownloadService,
        // Добавление PrismaService с мок-методами
        {
          provide: PrismaService,
          useValue: {
            download: {
              findMany: jest.fn(), // Мок метода findMany для скачиваний
              findFirst: jest.fn(), // Мок метода findFirst для скачиваний
              create: jest.fn(), // Мок метода create для скачиваний
              delete: jest.fn(), // Мок метода delete для скачиваний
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
    service = module.get<DownloadService>(DownloadService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис скачиваний определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllDownload
  describe('findAllDownload', () => {
    // Тестирование, что метод findAllDownload возвращает массив скаченных песен
    it('должен возвращать массив скаченных песен', async () => {
      jest.spyOn(prisma.download, 'findMany').mockResolvedValue(mockDownloads as any);
      const result = await service.findAllDownload(1);
      expect(result).toEqual(mockDownloads);
      expect(prisma.download.findMany).toHaveBeenCalledWith({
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
    // Тестирование, что метод findAllDownload выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.download, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllDownload(1)).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода createDownload
  describe('createDownload', () => {
    // Тестирование, что метод createDownload создаёт запись о скачивании
    it('должен создавать запись о скачивании', async () => {
      const mockUser = { id: 1 };
      const mockSong = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.download, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.download, 'create').mockResolvedValue(mockDownload as any);
      const result = await service.createDownload({ userId: 1, songId: 1 });
      expect(result).toEqual(mockDownload);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.song.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.download.create).toHaveBeenCalledWith({ data: { userId: 1, songId: 1 } });
    });
    // Тестирование, что метод createDownload выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createDownload({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
    // Тестирование, что метод createDownload выбрасывает NotFoundException, если песня не найдена
    it('должен выбрасывать NotFoundException, если песня не найдена', async () => {
      const mockUser = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(null);
      await expect(service.createDownload({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена'),
      );
    });
    // Тестирование, что метод createDownload выбрасывает NotFoundException, если песня уже добавлена в скаченное
    it('должен выбрасывать NotFoundException, если песня уже добавлена в скаченное', async () => {
      const mockUser = { id: 1 };
      const mockSong = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.song, 'findUnique').mockResolvedValue(mockSong as any);
      jest.spyOn(prisma.download, 'findFirst').mockResolvedValue(mockDownload as any);
      await expect(service.createDownload({ userId: 1, songId: 1 })).rejects.toThrow(
        new NotFoundException('Песня с id 1 уже добавлена в скаченное у пользователя с id 1'),
      );
    });
  });

  // Группа тестов для метода deleteDownload
  describe('deleteDownload', () => {
    // Тестирование, что метод deleteDownload удаляет запись о скачивании
    it('должен удалять запись о скачивании', async () => {
      jest.spyOn(prisma.download, 'findFirst').mockResolvedValue(mockDownload as any);
      jest.spyOn(prisma.download, 'delete').mockResolvedValue(mockDownload as any);
      const result = await service.deleteDownload(1, 1);
      expect(result).toEqual(mockDownload);
      expect(prisma.download.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteDownload выбрасывает NotFoundException, если запись о скачивании не найдена
    it('должен выбрасывать NotFoundException, если запись о скачивании не найдена', async () => {
      jest.spyOn(prisma.download, 'findFirst').mockResolvedValue(null);
      await expect(service.deleteDownload(1, 1)).rejects.toThrow(
        new NotFoundException('Песня с id 1 не найдена в скаченном пользователя с id 1'),
      );
    });
  });
});