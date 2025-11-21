// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { BlockedUserService } from '../blocked-user.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключение, которое выбрасывается при отсутствии данных
import { NotFoundException } from '@nestjs/common';

// Описание группы тестов для BlockedUserService
describe('BlockedUserService', () => {

  // Переменная для хранения экземпляра BlockedUserService
  let service: BlockedUserService;
  // Переменная для хранения экземпляра PrismaService
  let prisma: PrismaService;

  // Мок-данные для списка заблокированных пользователей
  const mockBlockedUsers = [
    {
      id: 1,
      userId: 1,
      User: {
        id: 1,
        username: 'user1',
      },
    },
  ];

  // Мок-данные для одного заблокированного пользователя
  const mockBlockedUser = {
    id: 1,
    userId: 1,
    User: {
      id: 1,
      username: 'user1',
    },
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BlockedUserService,
        // Добавление BlockedUserService в провайдеры
        {
          provide: PrismaService,
          useValue: {
            blockedUser: {
              findMany: jest.fn(), // Мок метода findMany для заблокированных пользователей
              findUnique: jest.fn(), // Мок метода findUnique для заблокированных пользователей
              create: jest.fn(), // Мок метода create для заблокированных пользователей
              delete: jest.fn(), // Мок метода delete для заблокированных пользователей
            },
            user: {
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<BlockedUserService>(BlockedUserService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис заблокированных пользователей определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllBlockedUsers
  describe('findAllBlockedUsers', () => {
    // Тестирование, что метод findAllBlockedUsers возвращает массив заблокированных пользователей
    it('должен возвращать массив заблокированных пользователей', async () => {
      jest.spyOn(prisma.blockedUser, 'findMany').mockResolvedValue(mockBlockedUsers as any);
      const result = await service.findAllBlockedUsers();
      expect(result).toEqual(mockBlockedUsers);
      expect(prisma.blockedUser.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllBlockedUsers выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      jest.spyOn(prisma.blockedUser, 'findMany').mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllBlockedUsers()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneBlockedUser
  describe('findOneBlockedUser', () => {
    // Тестирование, что метод findOneBlockedUser возвращает заблокированного пользователя по id
    it('должен возвращать заблокированного пользователя по id', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.blockedUser, 'findUnique').mockResolvedValue(mockBlockedUser as any);
      const result = await service.findOneBlockedUser(1, 1);
      expect(result).toEqual(mockBlockedUser);
      expect(prisma.blockedUser.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод findOneBlockedUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneBlockedUser(1, 1)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
    // Тестирование, что метод findOneBlockedUser выбрасывает NotFoundException, если заблокированный пользователь не найден
    it('должен выбрасывать NotFoundException, если заблокированный пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.blockedUser, 'findUnique').mockResolvedValue(null);
      await expect(service.findOneBlockedUser(1, 1)).rejects.toThrow(
        new NotFoundException('Заблокированный пользователь с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода createBlockedUser
  describe('createBlockedUser', () => {
    // Тестирование, что метод createBlockedUser создаёт запись о заблокированном пользователе
    it('должен создавать запись о заблокированном пользователе', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.blockedUser, 'findUnique').mockResolvedValue(null);
      jest.spyOn(prisma.blockedUser, 'create').mockResolvedValue(mockBlockedUser as any);
      const result = await service.createBlockedUser({ userId: 1 });
      expect(result).toEqual(mockBlockedUser);
      expect(prisma.blockedUser.create).toHaveBeenCalledWith({ data: { userId: 1 } });
    });
    // Тестирование, что метод createBlockedUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue(null);
      await expect(service.createBlockedUser({ userId: 1 })).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
    // Тестирование, что метод createBlockedUser выбрасывает NotFoundException, если пользователь уже заблокирован
    it('должен выбрасывать NotFoundException, если пользователь уже заблокирован', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.blockedUser, 'findUnique').mockResolvedValue(mockBlockedUser as any);
      await expect(service.createBlockedUser({ userId: 1 })).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 уже заблокирован'),
      );
    });
  });

  // Группа тестов для метода deleteBlockedUser
  describe('deleteBlockedUser', () => {
    // Тестирование, что метод deleteBlockedUser удаляет запись о заблокированном пользователе
    it('должен удалять запись о заблокированном пользователе', async () => {
      jest.spyOn(prisma.blockedUser, 'findUnique').mockResolvedValue(mockBlockedUser as any);
      jest.spyOn(prisma.blockedUser, 'delete').mockResolvedValue(mockBlockedUser as any);
      const result = await service.deleteBlockedUser(1);
      expect(result).toEqual(mockBlockedUser);
      expect(prisma.blockedUser.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteBlockedUser выбрасывает NotFoundException, если запись о заблокированном пользователе не найдена
    it('должен выбрасывать NotFoundException, если запись о заблокированном пользователе не найдена', async () => {
      jest.spyOn(prisma.blockedUser, 'findUnique').mockResolvedValue(null);
      await expect(service.deleteBlockedUser(1)).rejects.toThrow(
        new NotFoundException('Запись о заблокированном пользователе с id 1 не найдена'),
      );
    });
  });
});