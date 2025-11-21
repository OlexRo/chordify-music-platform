// Модуль для создания тестовой среды и модульного тестирования
import { Test, TestingModule } from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { GenreResolver } from '../genre.resolver';
// Сервис для работы с жанрами
import { GenreService } from '../genre.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для GenreResolver
describe('GenreResolver', () => {

  // Переменная для экземпляра GenreResolver
  let resolver: GenreResolver;
  // Переменная для экземпляра GenreService
  let service: GenreService;

  // Мок-данные для списка жанров
  const mockGenres = [
    {
      id: 1,
      titleGenre: 'Жанр 1',
      descriptionGenre: 'Описание жанра 1',
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
      userId: 1,
    },
  ];

  // Мок-данные для одного жанра
  const mockGenre = {
    id: 1,
    titleGenre: 'Жанр 1',
    descriptionGenre: 'Описание жанра 1',
    createdAt: new Date('2024-01-01T10:00:00Z'),
    updatedAt: new Date('2024-01-01T10:00:00Z'),
    userId: 1,
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление GenreResolver в провайдеры
        GenreResolver,
        // Замена GenreService на мок-сервис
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
    resolver = module.get<GenreResolver>(GenreResolver);
    service = module.get<GenreService>(GenreService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllGenres
  describe('findAllGenres', () => {
    // Тестирование, что метод findAllGenres возвращает список жанров
    it('должен возвращать список жанров', async () => {
      jest.spyOn(service, 'findAllGenres').mockResolvedValue(mockGenres);
      const result = await resolver.findAllGenres();
      expect(result).toEqual(mockGenres);
    });
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllGenres').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllGenres()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneGenre
  describe('findOneGenre', () => {
    it('должен выбрасывать NotFoundException, если жанр не найден', async () => {
      jest.spyOn(service, 'findOneGenre').mockRejectedValue(
        new NotFoundException('Жанр с id 1 не найден'),
      );
      await expect(resolver.findOneGenre(1)).rejects.toThrow(
        new NotFoundException('Жанр с id 1 не найден'),
      );
    });
  });

  // Описание тестов для метода createGenre
  describe('createGenre', () => {
    // Тестирование, что метод createGenre успешно создаёт жанр
    it('должен создавать жанр', async () => {
      const mockGenreInput = {
        titleGenre: 'Новый жанр',
        descriptionGenre: 'Описание нового жанра',
      };
      jest.spyOn(service, 'createGenre').mockResolvedValue(mockGenre);
      const result = await resolver.createGenre(1, mockGenreInput);
      expect(result).toEqual(mockGenre);
    });

    // Тестирование, что метод createGenre выбрасывает ошибку, если пользователь не найден
    it('должен выбрасывать ошибку, если пользователь не найден', async () => {
      jest.spyOn(service, 'createGenre').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
      await expect(
        resolver.createGenre(1, {
          titleGenre: 'Новый жанр',
          descriptionGenre: 'Описание нового жанра',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода updateGenre
  describe('updateGenre', () => {
    // Тестирование, что метод updateGenre успешно обновляет жанр
    it('должен обновить жанр', async () => {
      jest.spyOn(service, 'updateGenre').mockResolvedValue(mockGenre);
      const result = await resolver.updateGenre(1, {
        titleGenre: 'Новый жанр',
        descriptionGenre: 'Описание нового жанра',
      });
      expect(result).toEqual(mockGenre);
    });
    // Тестирование, что метод updateGenre выбрасывает NotFoundException при отсутствии жанра
    it('должен выбрасывать NotFoundException при отсутствии жанра', async () => {
      jest.spyOn(service, 'updateGenre').mockRejectedValue(
        new NotFoundException('Жанр с id 1 не найден'),
      );
      await expect(
        resolver.updateGenre(1, {
          titleGenre: 'Новый жанр',
          descriptionGenre: 'Описание нового жанра',
        }),
      ).rejects.toThrow(new NotFoundException('Жанр с id 1 не найден'));
    });
  });

  // Описание тестов для метода deleteGenre
  describe('deleteGenre', () => {
    // Тестирование, что метод deleteGenre выбрасывает NotFoundException при удалении несуществующего жанра
    it('должен выбрасывать NotFoundException при удалении несуществующего жанра', async () => {
      jest.spyOn(service, 'deleteGenre').mockRejectedValue(
        new NotFoundException('Жанр с id 1 не найден'),
      );
      await expect(resolver.deleteGenre(1)).rejects.toThrow(
        new NotFoundException('Жанр с id 1 не найден'),
      );
    });
  });
});