// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { SingerService } from '../singer.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии певца
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для SingerService
describe('SingerService', () => {

  // Переменная для хранения экземпляра SingerService
  let service: SingerService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка певцов
  const mockSingers = [
    {
      id: 1,
      singerName: 'Певец 1',
      statusSinger: true,
      userId: 1,
      photoPath: '/upload/singer-photo/singer-photo-photo1.jpg',
    },
  ];

  // Мок-данные для одного певца
  const mockSinger = {
    id: 1,
    singerName: 'Певец 1',
    statusSinger: true,
    userId: 1,
    photoPath: '/upload/singer-photo/singer-photo-photo1.jpg',
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SingerService,
        // Добавление SingerService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            singer: {
              findMany: jest.fn(), // Мок метода findMany для певцов
              findUnique: jest.fn(), // Мок метода findUnique для певцов
              create: jest.fn(), // Мок метода create для певцов
              update: jest.fn(), // Мок метода update для певцов
              delete: jest.fn(), // Мок метода delete для певцов
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<SingerService>(SingerService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис певцов определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllSingers
  describe('findAllSingers', () => {
    // Тестирование, что метод findAllSingers возвращает массив певцов
    it('должен возвращать массив певцов', async () => {
      jest.spyOn(prisma.singer, 'findMany').mockResolvedValue(mockSingers as any);
      const result = await service.findAllSingers();
      expect(result).toEqual(mockSingers);
      expect(prisma.singer.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllSingers выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.singer, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllSingers()).rejects.toThrow('Неизвестная ошибка: Ошибка');
    });
  });

  // Группа тестов для метода findOneSinger
  describe('findOneSinger', () => {
    // Тестирование, что метод findOneSinger возвращает певца по id
    it('должен возвращать певца по id', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      const result = await service.findOneSinger(1);
      expect(result).toEqual({ ...mockSinger, albums: [] });
      expect(prisma.singer.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { Album: { include: { Song: { include: { Genre: true } } } } },
      });
    });
    // Тестирование, что метод findOneSinger выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneSinger(1)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода createSinger
  describe('createSinger', () => {
    // Тестирование, что метод createSinger создаёт певца
    it('должен создавать певца', async () => {
      const mockUser = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.singer, 'create').mockResolvedValue(mockSinger as any);
      const result = await service.createSinger(1, {
        singerName: 'Новый певец',
        statusSinger: true,
        nickName: 'nickname',
        birthDate: new Date('1990-01-01'),
        careerStart: new Date('2010-01-01'),
      }, undefined);
      expect(result).toEqual(mockSinger);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.singer.create).toHaveBeenCalledWith({
        data: {
          singerName: 'Новый певец',
          statusSinger: true,
          nickName: 'nickname',
          birthDate: new Date('1990-01-01'),
          careerStart: new Date('2010-01-01'),
          photoPath: undefined,
          userId: 1,
        },
      });
    });
    // Тестирование, что метод createSinger выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createSinger(1, {
        singerName: 'Новый певец',
        statusSinger: true,
        nickName: 'nickname',
        birthDate: new Date('1990-01-01'),
        careerStart: new Date('2010-01-01'),
      }, undefined)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода updateSinger
  describe('updateSinger', () => {
    // Тестирование, что метод updateSinger обновляет певца
    it('должен обновлять певца', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.singer, 'update').mockResolvedValue(mockSinger as any);
      const result = await service.updateSinger(1, {
        singerName: 'Новый певец',
        statusSinger: true,
        nickName: 'nickname',
        birthDate: new Date('1990-01-01'),
        careerStart: new Date('2010-01-01'),
      }, undefined);
      expect(result).toEqual(mockSinger);
      expect(prisma.singer.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          singerName: 'Новый певец',
          statusSinger: true,
          nickName: 'nickname',
          birthDate: new Date('1990-01-01'),
          careerStart: new Date('2010-01-01'),
          photoPath: undefined,
        },
      });
    });
    // Тестирование, что метод updateSinger выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(service.updateSinger(1, {
        singerName: 'Новый певец',
        statusSinger: true,
        nickName: 'nickname',
        birthDate: new Date('1990-01-01'),
        careerStart: new Date('2010-01-01'),
      }, undefined)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода deleteSinger
  describe('deleteSinger', () => {
    // Тестирование, что метод deleteSinger удаляет певца
    it('должен удалять певца', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.singer, 'delete').mockResolvedValue(mockSinger as any);
      const result = await service.deleteSinger(1);
      expect(result).toEqual(mockSinger);
      expect(prisma.singer.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteSinger выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(service.deleteSinger(1)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода createSingerStatus
  describe('createSingerStatus', () => {
    // Тестирование, что метод createSingerStatus изменяет статус певца
    it('должен изменять статус певца', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(mockSinger as any);
      jest.spyOn(prisma.singer, 'update').mockResolvedValue({ ...mockSinger, statusSinger: false } as any);
      const result = await service.createSingerStatus(1);
      expect(result).toEqual({ ...mockSinger, statusSinger: false });
      expect(prisma.singer.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { statusSinger: false },
      });
    });
    // Тестирование, что метод createSingerStatus выбрасывает NotFoundException, если певец не найден
    it('должен выбрасывать NotFoundException, если певец не найден', async () => {
      jest.spyOn(prisma.singer, 'findUnique').mockResolvedValue(null);
      await expect(service.createSingerStatus(1)).rejects.toThrow(
        new NotFoundException('Певец с id 1 не найден'),
      );
    });
  });
});