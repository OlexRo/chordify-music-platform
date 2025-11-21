// Модуль для создания тестовой среды и модульного тестирования
import { Test, TestingModule } from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { AwardResolver } from '../award.resolver';
// Сервис для работы с наградами
import { AwardService } from '../award.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Guard для проверки ролей
import { RoleGuard } from '../../../guard/user-role.guard';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для AwardResolver
describe('AwardResolver', () => {

  // Переменная для экземпляра AwardResolver
  let resolver: AwardResolver;
  // Переменная для экземпляра AwardService
  let service: AwardService;

  // Мок-данные для списка наград
  const mockAwards = [
    {
      id: 1,
      titleAward: 'Награда 1',
      descriptionAward: 'Описание награды 1',
      photoPath: '/upload/award-photo/award-photo1.jpg',
      createdAt: new Date('2024-01-01T10:00:00Z'),
      updatedAt: new Date('2024-01-01T10:00:00Z'),
    },
  ];

  // Мок-данные для одной награды
  const mockAward = {
    id: 1,
    titleAward: 'Награда 1',
    descriptionAward: 'Описание награды 1',
    photoPath: '/upload/award-photo/award-photo1.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление AwardResolver в провайдеры
        AwardResolver,
        // Замена AwardService на мок-сервис
        AwardService,
        {
          provide: PrismaService,
          useValue: {
            award: {
              findMany: jest.fn(), // Мок метода findMany для наград
              findUnique: jest.fn(), // Мок метода findUnique для наград
              create: jest.fn(), // Мок метода create для наград
              update: jest.fn(), // Мок метода update для наград
              delete: jest.fn(), // Мок метода delete для наград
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
    resolver = module.get<AwardResolver>(AwardResolver);
    service = module.get<AwardService>(AwardService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllAwards
  describe('findAllAwards', () => {
    // Тестирование, что метод findAllAwards возвращает список наград
    it('должен возвращать список наград', async () => {
      // Мокаем вызов метода findAllAwards
      jest.spyOn(service, 'findAllAwards').mockResolvedValue(mockAwards);
      const result = await resolver.findAllAwards();
      // Проверка, что результат совпадает с мокированным значением
      expect(result).toEqual(mockAwards);
    });
    // Тестирование, что метод findAllAwards выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllAwards').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllAwards()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneAward
  describe('findOneAward', () => {
    // Тестирование, что метод findOneAward возвращает одну награду
    it('должен возвращать одну награду', async () => {
      jest.spyOn(service, 'findOneAward').mockResolvedValue(mockAward);
      const result = await resolver.findOneAward(1);
      expect(result).toEqual(mockAward);
    });
    // Тестирование, что метод findOneAward выбрасывает NotFoundException, если награда не найдена
    it('должен выбрасывать NotFoundException, если награда не найдена', async () => {
      jest.spyOn(service, 'findOneAward').mockRejectedValue(
        new NotFoundException('Награда с id 1 не найдена'),
      );
      await expect(resolver.findOneAward(1)).rejects.toThrow(
        new NotFoundException('Награда с id 1 не найдена'),
      );
    });
  });

  // Описание тестов для метода createAward
  describe('createAward', () => {
    // Тестирование, что метод createAward успешно создаёт награду
    it('должен создавать награду', async () => {
      const mockCreateAwardInput = {
        titleAward: 'Обновленная награда',
        descriptionAward: 'Обновленное описание'
      };
      jest.spyOn(service, 'createAward').mockResolvedValue(mockAward);
      const result = await resolver.createAward(mockCreateAwardInput, undefined);
      expect(result).toEqual(mockAward);
    });
    // Тестирование, что метод createAward выбрасывает ошибку при неудачном создании
    it('должен выбрасывать ошибку при неудачном создании', async () => {
      jest.spyOn(service, 'createAward').mockRejectedValue(new Error('Ошибка'));
      await expect(
        resolver.createAward({
            titleAward: 'Обновленная награда',
            descriptionAward: 'Обновленное описание'
          }, undefined,
        ),
      ).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода updateAward
  describe('updateAward', () => {
    // Тестирование, что метод updateAward успешно обновляет награду
    it('должен обновлять награду', async () => {
      const mockUpdateAwardInput = {
        titleAward: 'Обновленная награда',
        descriptionAward: 'Обновленное описание'
      };
      jest.spyOn(service, 'updateAward').mockResolvedValue(mockAward);
      const result = await resolver.updateAward(1, mockUpdateAwardInput, undefined);
      expect(result).toEqual(mockAward);
    });
    // Тестирование, что метод updateAward выбрасывает NotFoundException, если награда не найдена
    it('должен выбрасывать NotFoundException, если награда не найдена', async () => {
      jest.spyOn(service, 'updateAward').mockRejectedValue(
        new NotFoundException('Награда с id 1 не найдена'),
      );
      await expect(
        resolver.updateAward(1, {
            titleAward: 'Обновленная награда',
            descriptionAward: 'Обновленное описание'
          }, undefined,
        ),
      ).rejects.toThrow(new NotFoundException('Награда с id 1 не найдена'));
    });
  });

  // Описание тестов для метода deleteAward
  describe('deleteAward', () => {
    // Тестирование, что метод deleteAward успешно удаляет награду
    it('должен удалять награду', async () => {
      jest.spyOn(service, 'deleteAward').mockResolvedValue(mockAward);
      const result = await resolver.deleteAward(1);
      expect(result).toEqual(mockAward);
    });
    // Тестирование, что метод deleteAward выбрасывает NotFoundException, если награда не найдена
    it('должен выбрасывать NotFoundException, если награда не найдена', async () => {
      jest.spyOn(service, 'deleteAward').mockRejectedValue(
        new NotFoundException('Награда с id 1 не найдена'),
      );
      await expect(resolver.deleteAward(1)).rejects.toThrow(
        new NotFoundException('Награда с id 1 не найдена'),
      );
    });
  });
});