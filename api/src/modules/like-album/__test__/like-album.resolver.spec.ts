// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { LikeAlbumResolver } from '../like-album.resolver';
// Сервис для работы с избранными альбомами
import { LikeAlbumService } from '../like-album.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// DTO для передачи данных при добавлении альбома в избранное
import { CreateLikeAlbumInput } from '../dto/create-like-album.input';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для LikeAlbumResolver
describe('LikeAlbumResolver', () => {

  // Переменная для экземпляра LikeAlbumResolver
  let resolver: LikeAlbumResolver;
  // Переменная для экземпляра LikeAlbumService
  let service: LikeAlbumService;

  // Мок-данные для списка избранных альбомов
  const mockLikeAlbums = [
    {
      id: 1,
      userId: 1,
      albumId: 1,
      flag: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Мок-данные для одного избранного альбома
  const mockLikeAlbum = {
    id: 1,
    userId: 1,
    albumId: 1,
    flag: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление LikeAlbumResolver в провайдеры
        LikeAlbumResolver,
        {
          provide: LikeAlbumService,
          useValue: {
            findAllLikeAlbums: jest.fn(), // Мок метода findAllLikeAlbums
            createLikeAlbum: jest.fn(), // Мок метода createLikeAlbum
            deleteLikeAlbum: jest.fn(), // Мок метода deleteLikeAlbum
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<LikeAlbumResolver>(LikeAlbumResolver);
    service = module.get<LikeAlbumService>(LikeAlbumService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllLikeAlbums
  describe('findAllLikeAlbums', () => {
    // Тестирование, что метод findAllLikeAlbums возвращает список избранных альбомов
    it('должен возвращать список избранных альбомов', async () => {
      jest.spyOn(service, 'findAllLikeAlbums').mockResolvedValue(mockLikeAlbums);
      const result = await resolver.findAllLikeAlbums(1);
      expect(result).toEqual(mockLikeAlbums);
    });

    // Тестирование, что метод findAllLikeAlbums выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllLikeAlbums').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllLikeAlbums(1)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода createLikeAlbum
  describe('createLikeAlbum', () => {
    // Тестирование, что метод createLikeAlbum успешно создаёт избранный альбом
    it('должен создавать избранный альбом', async () => {
      const mockCreateLikeAlbumInput: CreateLikeAlbumInput = {
        userId: 1,
        albumId: 1,
      };
      // Мокаем вызов метода createLikeAlbum
      jest.spyOn(service, 'createLikeAlbum').mockResolvedValue(mockLikeAlbum);
      const result = await resolver.createLikeAlbum(mockCreateLikeAlbumInput);
      expect(result).toEqual(mockLikeAlbum);
    });

    // Тестирование, что метод createLikeAlbum выбрасывает ошибку, если альбом не найден
    it('должен выбрасывать ошибку, если альбом не найден', async () => {
      const mockCreateLikeAlbumInput: CreateLikeAlbumInput = {
        userId: 1,
        albumId: 1,
      };
      jest.spyOn(service, 'createLikeAlbum').mockRejectedValue(new NotFoundException('Альбом не найден'));
      await expect(resolver.createLikeAlbum(mockCreateLikeAlbumInput)).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода deleteLikeAlbum
  describe('deleteLikeAlbum', () => {
    // Тестирование, что метод deleteLikeAlbum успешно удаляет избранный альбом
    it('должен удалять избранный альбом', async () => {
      jest.spyOn(service, 'deleteLikeAlbum').mockResolvedValue(mockLikeAlbum);
      const result = await resolver.deleteLikeAlbum(1, 1);
      expect(result).toEqual(mockLikeAlbum);
    });
    // Тестирование, что метод deleteLikeAlbum выбрасывает NotFoundException при удалении несуществующего избранного альбома
    it('должен выбрасывать NotFoundException при удалении несуществующего избранного альбома', async () => {
      jest.spyOn(service, 'deleteLikeAlbum').mockRejectedValue(new NotFoundException('Избранный альбом не найден'));
      await expect(resolver.deleteLikeAlbum(1, 1)).rejects.toThrow(new NotFoundException('Избранный альбом не найден'));
    });
  });
});