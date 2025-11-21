// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { AlbumResolver } from '../album.resolver';
// Сервис для работы с альбомом
import { AlbumService } from '../album.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для AlbumResolver
describe('AlbumResolver', () => {

  // Переменная для экземпляра AlbumResolver
  let resolver: AlbumResolver;
  // Переменная для экземпляра AlbumService
  let service: AlbumService;

  // Мок-данные для списка альбомов
  const mockAlbums = [
    {
      id: 1,
      titleAlbum: 'Альбом 1',
      statusAlbum: true,
      descriptionAlbum: 'Описание к альбому 1',
      photoPath: '/upload/album-photo/album-photo1.jpg',
      releaseDate: new Date('2024-01-01'),
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
      singerId: 1,
    }
  ];

  // Мок-данные для одного альбома
  const mockAlbum = {
    id: 1,
    titleAlbum: 'Альбом 1',
    statusAlbum: true,
    descriptionAlbum: 'Описание к альбому 1',
    photoPath: '/upload/album-photo/album-photo1.jpg',
    releaseDate: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    singerId: 1,
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление AlbumResolver в провайдеры
        AlbumResolver,
        // Замена AlbumService на мок-сервис
        AlbumService,
        {
          provide: PrismaService,
          useValue: { album: {
              findMany: jest.fn(), // Мок метода findMany для альбомов
              findUnique: jest.fn(), // Мок метода findUnique для альбомов
              create: jest.fn(), // Мок метода create для альбомов
              update: jest.fn(), // Мок метода update для альбомов
              delete: jest.fn(), // Мок метода delete для альбомов
            }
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
    resolver = module.get<AlbumResolver>(AlbumResolver);
    service = module.get<AlbumService>(AlbumService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllAlbums
  describe('findAllAlbums', () => {
    // Тестирование, что метод findAllAlbums возвращает список альбомов
    it('должен возвращать список альбомов', async () => {
      jest.spyOn(service, 'findAllAlbums').mockResolvedValue(mockAlbums);
      const result = await resolver.findAllAlbums();
      expect(result).toEqual(mockAlbums);
    });
    // Тестирование, что метод findAllAlbums выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllAlbums').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllAlbums()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneAlbum
  describe('findOneAlbum', () => {
    // Тестирование, что метод findOneAlbum выбрасывает NotFoundException, если альбом не найден
    it('должен выбрасывать NotFoundException, если альбом не найден', async () => {
      jest.spyOn(service, 'findOneAlbum').mockRejectedValue(
        new NotFoundException('Альбом с id 1 не найден')
      );
      await expect(resolver.findOneAlbum(1)).rejects.toThrow(
        new NotFoundException('Альбом с id 1 не найден')
      );
    });
  });

  // Описание тестов для метода createAlbum
  describe('createAlbum', () => {
    // Тестирование, что метод createAlbum успешно создаёт альбом
    it('должен создавать альбом', async () => {
      const mockAlbumInput = {
        titleAlbum: 'Новый',
        statusAlbum: false,
        releaseDate: new Date(),
      };
      jest.spyOn(service, 'createAlbum').mockResolvedValue(mockAlbum);
      const result = await resolver.createAlbum(1, mockAlbumInput, undefined);
      expect(result).toEqual(mockAlbum);
    });
    // Тестирование, что метод createAlbum выбрасывает ошибку, если певец не найден
    it('должен выбрасывать ошибку, если певец не найден', async () => {
      jest.spyOn(service, 'createAlbum').mockRejectedValue(
        new NotFoundException('Певец с id 1 не найден'),
      );
      await expect(
        resolver.createAlbum(1, {
          titleAlbum: 'Новый альбом',
          releaseDate: new Date(),
          statusAlbum: true
        }, undefined),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // Описание тестов для метода updateAlbum
  describe('updateAlbum', () => {
    // Тестирование, что метод updateAlbum успешно обновляет альбом
    it('должен обновить альбом', async () => {
      jest.spyOn(service, 'updateAlbum').mockResolvedValue(mockAlbum);
      const result = await resolver.updateAlbum(1, {
        titleAlbum: 'Альбом',
        releaseDate: new Date(),
        statusAlbum: true
      }, undefined);
      expect(result).toEqual(mockAlbum);
    });
    // Тестирование, что метод updateAlbum выбрасывает NotFoundException при отсутствии альбома
    it('должен выбрасывать NotFoundException при отсутствии альбома', async () => {
      jest.spyOn(service, 'updateAlbum').mockRejectedValue(
        new NotFoundException('Альбом с id 1 не найден')
      );
      await expect(
        resolver.updateAlbum(1, {
          titleAlbum: 'Альбом',
          releaseDate: new Date(),
          statusAlbum: true
        }, undefined)
      ).rejects.toThrow(new NotFoundException('Альбом с id 1 не найден'));
    });
  });

  // Описание тестов для метода deleteAlbum
  describe('deleteAlbum', () => {
    // Тестирование, что метод deleteAlbum выбрасывает NotFoundException при удалении несуществующего альбома
    it('должен выбрасывать NotFoundException при удалении несуществующего альбома', async () => {
      jest.spyOn(service, 'deleteAlbum').mockRejectedValue(
        new NotFoundException('Альбом с id 1 не найден')
      );
      await expect(resolver.deleteAlbum(1)).rejects.toThrow(
        new NotFoundException('Альбом с id 1 не найден')
      );
    });
  });

  // Описание тестов для метода createAlbumStatus
  describe('createAlbumStatus', () => {
    // Тестирование, что метод createAlbumStatus выбрасывает ошибку, если альбом не найден
    it('должен выбрасывать ошибку, если альбом не найден', async () => {
      jest.spyOn(service, 'createAlbumStatus').mockRejectedValue(
        new NotFoundException('Альбом с id 1 не найден')
      );
      await expect(resolver.createAlbumStatus(1)).rejects.toThrow(
        new NotFoundException('Альбом с id 1 не найден')
      );
    });
  });
});
