// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { AwardService } from '../award.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии награды
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для AwardService
describe('AwardService', () => {

  // Переменная для хранения экземпляра AwardService
  let service: AwardService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка наград
  const mockAwards = [
    {
      id: 1,
      titleAward: 'Награда 1',
      descriptionAward: 'Описание награды 1',
      photoPath: '/upload/album-photo/award-photo1.jpg',
    },
  ];

  // Мок-данные для одной награды
  const mockAward = {
    id: 1,
    titleAward: 'Награда 1',
    descriptionAward: 'Описание награды 1',
    photoPath: '/upload/album-photo/award-photo1.jpg',
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AwardService,
        // Добавление AwardService в провайдеры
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
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<AwardService>(AwardService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис наград определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllAwards
  describe('findAllAwards', () => {
    // Тестирование, что метод findAllAwards возвращает массив наград
    it('должен возвращать массив наград', async () => {
      jest.spyOn(prisma.award, 'findMany').mockResolvedValue(mockAwards as any);
      const result = await service.findAllAwards();
      expect(result).toEqual(mockAwards);
      expect(prisma.award.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllAwards выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.award, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllAwards()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneAward
  describe('findOneAward', () => {
    // Тестирование, что метод findOneAward возвращает награду по id
    it('должен возвращать награду по id', async () => {
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(mockAward as any);
      const result = await service.findOneAward(1);
      expect(result).toEqual(mockAward);
      expect(prisma.award.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод findOneAward выбрасывает NotFoundException, если награда не найдена
    it('должен выбрасывать NotFoundException, если награда не найдена', async () => {
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneAward(1)).rejects.toThrow(
        new NotFoundException('Награда с id 1 не найдена'),
      );
    });
  });

  // Группа тестов для метода createAward
  describe('createAward', () => {
    // Тестирование, что метод createAward создаёт награду
    it('должен создавать награду', async () => {
      jest.spyOn(prisma.award, 'create').mockResolvedValue(mockAward as any);
      const result = await service.createAward({
          titleAward: 'Новая награда',
          descriptionAward: 'Описание новой награды',
          photoPath: '/upload/album-photo/award-photo1.jpg',
        }, undefined,
      );
      expect(result).toEqual(mockAward);
      expect(prisma.award.create).toHaveBeenCalledWith({
        data: {
          titleAward: 'Новая награда',
          descriptionAward: 'Описание новой награды',
          photoPath: '/upload/album-photo/award-photo1.jpg',
        },
      });
    });
    // Тестирование, что метод createAward выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.award, 'create').mockRejectedValue(new Error('Ошибка'));
      await expect(
        service.createAward({
            titleAward: 'Новая награда',
            descriptionAward: 'Описание новой награды',
            photoPath: '/upload/album-photo/award-photo1.jpg',
          }, undefined,
        ),
      ).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода updateAward
  describe('updateAward', () => {
    // Тестирование, что метод updateAward обновляет награду
    it('должен обновлять награду', async () => {
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(mockAward as any);
      jest.spyOn(prisma.award, 'update').mockResolvedValue(mockAward as any);
      const result = await service.updateAward(1, {
          titleAward: 'Обновленная награда',
          descriptionAward: 'Обновленное описание награды',
        }, undefined,
      );
      expect(result).toEqual(mockAward);
      expect(prisma.award.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          titleAward: 'Обновленная награда',
          descriptionAward: 'Обновленное описание награды',
          photoPath: '/upload/album-photo/award-photo1.jpg',
        },
      });
    });

    // Тестирование, что метод updateAward выбрасывает NotFoundException, если награда не найдена
    it('должен выбрасывать NotFoundException, если награда не найдена', async () => {
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(null);
      await expect(
        service.updateAward(1, {
            titleAward: 'Обновленная награда',
            descriptionAward: 'Обновленное описание награды',
          }, undefined,
        ),
      ).rejects.toThrow(new NotFoundException('Награда с id 1 не найдена'));
    });
  });

  // Группа тестов для метода deleteAward
  describe('deleteAward', () => {
    // Тестирование, что метод deleteAward удаляет награду
    it('должен удалять награду', async () => {
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(mockAward as any);
      jest.spyOn(prisma.award, 'delete').mockResolvedValue(mockAward as any);
      const result = await service.deleteAward(1);
      expect(result).toEqual(mockAward);
      expect(prisma.award.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteAward выбрасывает NotFoundException, если награда не найдена
    it('должен выбрасывать NotFoundException, если награда не найдена', async () => {
      jest.spyOn(prisma.award, 'findUnique').mockResolvedValue(null);
      await expect(service.deleteAward(1)).rejects.toThrow(
        new NotFoundException('Награда с id 1 не найдена'),
      );
    });
  });
});