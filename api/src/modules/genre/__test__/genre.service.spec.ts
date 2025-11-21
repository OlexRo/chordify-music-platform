// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { GenreService } from '../genre.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии жанра
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для GenreService
describe('GenreService', () => {

  // Переменная для хранения экземпляра GenreService
  let service: GenreService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка жанров
  const mockGenres = [
    { id: 1, titleGenre: 'Rock', userId: 1 },
    { id: 2, titleGenre: 'Jazz', userId: 1 },
  ];

  // Мок-данные для одного жанра
  const mockGenre = { titleGenre: 'Rock', userId: 1 };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GenreService,
        {
          provide: PrismaService,
          useValue: {
            genre: {
              findMany: jest.fn(), // Мок метода findMany для жанров
              findUnique: jest.fn(), // Мок метода findUnique для жанров
              create: jest.fn(), // Мок метода create для жанров
              update: jest.fn(), // Мок метода update для жанров
              delete: jest.fn(), // Мок метода delete для жанров
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<GenreService>(GenreService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис жанров определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllGenres
  describe('findAllGenres', () => {
    // Тестирование, что метод findAllGenres возвращает массив жанров
    it('должен возвращать массив жанров', async () => {
      jest.spyOn(prisma.genre, 'findMany').mockResolvedValue(mockGenres as any);
      const result = await service.findAllGenres();
      expect(result).toEqual(mockGenres);
      expect(prisma.genre.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllGenres выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.genre, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllGenres()).rejects.toThrow('Неизвестная ошибка: Ошибка');
    });
  });

  // Группа тестов для метода findOneGenre
  describe('findOneGenre', () => {
    // Тестирование, что метод findOneGenre возвращает жанр по id
    it('должен возвращать жанр по id', async () => {
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(mockGenre as any);
      const result = await service.findOneGenre(1);
      expect(result).toEqual(mockGenre);
      expect(prisma.genre.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { Song: { include: { Album: { include: { Singer: true } } } } },
      });
    });
    // Тестирование, что метод findOneGenre выбрасывает NotFoundException, если жанр не найден
    it('должен выбрасывать NotFoundException, если жанр не найден', async () => {
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneGenre(1)).rejects.toThrow(
        new NotFoundException('Жанр с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода createGenre
  describe('createGenre', () => {
    // Тестирование, что метод createGenre создаёт жанр
    it('должен создавать жанр', async () => {
      const mockUser = { id: 1 };
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as any);
      jest.spyOn(prisma.genre, 'create').mockResolvedValue(mockGenre as any);
      const result = await service.createGenre(1, { titleGenre: 'Rock' });
      expect(result).toEqual(mockGenre);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prisma.genre.create).toHaveBeenCalledWith({
        data: { titleGenre: 'Rock', userId: 1 },
      });
    });
    // Тестирование, что метод createGenre выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createGenre(1, { titleGenre: 'Rock' })).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода updateGenre
  describe('updateGenre', () => {
    // Тестирование, что метод updateGenre обновляет жанр
    it('должен обновлять жанр', async () => {
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(mockGenre as any);
      jest.spyOn(prisma.genre, 'update').mockResolvedValue(mockGenre as any);
      const result = await service.updateGenre(1, { titleGenre: 'Rock' });
      expect(result).toEqual(mockGenre);
      expect(prisma.genre.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { titleGenre: 'Rock' },
      });
    });
    // Тестирование, что метод updateGenre выбрасывает NotFoundException, если жанр не найден
    it('должен выбрасывать NotFoundException, если жанр не найден', async () => {
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(null);
      await expect(service.updateGenre(1, { titleGenre: 'Rock' })).rejects.toThrow(
        new NotFoundException('Жанр с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода deleteGenre
  describe('deleteGenre', () => {
    // Тестирование, что метод deleteGenre удаляет жанр
    it('должен удалять жанр', async () => {
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(mockGenre as any);
      jest.spyOn(prisma.genre, 'delete').mockResolvedValue(mockGenre as any);
      const result = await service.deleteGenre(1);
      expect(result).toEqual(mockGenre);
      expect(prisma.genre.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteGenre выбрасывает NotFoundException, если жанр не найден
    it('должен выбрасывать NotFoundException, если жанр не найден', async () => {
      jest.spyOn(prisma.genre, 'findUnique').mockResolvedValue(null);
      await expect(service.deleteGenre(1)).rejects.toThrow(
        new NotFoundException('Жанр с id 1 не найден'),
      );
    });
  });
});