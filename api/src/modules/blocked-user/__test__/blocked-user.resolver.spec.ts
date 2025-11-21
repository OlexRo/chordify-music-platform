// Импорт необходимых модулей для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { BlockedUserResolver } from '../blocked-user.resolver';
// Сервис, который содержит бизнес-логику
import { BlockedUserService } from '../blocked-user.service';
// Импорт DTO для передачи данных при создании заблокированного пользователя
import { CreateBlockedUserInput } from '../dto/create-blocked-user.input';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';

// Описание тестов для BlockedUserResolver
describe('BlockedUserResolver', () => {
  // Переменная для экземпляра BlockedUserResolver
  let resolver: BlockedUserResolver;
  // Переменная для экземпляра BlockedUserService
  let service: BlockedUserService;

  // Мок-данные для списка заблокированных пользователей
  const mockBlockedUsers = [
    {
      id: 1,
      userId: 1,
      blockedUserId: 2,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  ];

  // Мок-данные для одного заблокированного пользователя
  const mockBlockedUser = {
    id: 1,
    userId: 1,
    blockedUserId: 2,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление BlockedUserResolver в провайдеры
        BlockedUserResolver,
        {
          provide: BlockedUserService,
          useValue: {
            findAllBlockedUsers: jest.fn(), // Мок метода findAllBlockedUsers
            findOneBlockedUser: jest.fn(), // Мок метода findOneBlockedUser
            createBlockedUser: jest.fn(), // Мок метода createBlockedUser
            deleteBlockedUser: jest.fn(), // Мок метода deleteBlockedUser
          },
        },
      ],
    }).compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<BlockedUserResolver>(BlockedUserResolver);
    service = module.get<BlockedUserService>(BlockedUserService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllBlockedUsers
  describe('findAllBlockedUsers', () => {
    it('должен возвращать список заблокированных пользователей', async () => {
      jest.spyOn(service, 'findAllBlockedUsers').mockResolvedValue(mockBlockedUsers);
      const result = await resolver.findAllBlockedUsers();
      expect(result).toEqual(mockBlockedUsers);
    });
    // Тестирование, что метод findAllBlockedUsers выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllBlockedUsers').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllBlockedUsers()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneBlockedUser
  describe('findOneBlockedUser', () => {
    it('должен возвращать заблокированного пользователя по id', async () => {
      jest.spyOn(service, 'findOneBlockedUser').mockResolvedValue(mockBlockedUser);
      const result = await resolver.findOneBlockedUser(1, 2);
      expect(result).toEqual(mockBlockedUser);
    });
    // Тестирование, что метод findOneBlockedUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если заблокированный пользователь не найден', async () => {
      jest.spyOn(service, 'findOneBlockedUser').mockRejectedValue(
        new NotFoundException('Заблокированный пользователь не найден'),
      );
      await expect(resolver.findOneBlockedUser(1, 2)).rejects.toThrow(
        new NotFoundException('Заблокированный пользователь не найден'),
      );
    });
  });

  // Описание тестов для метода createBlockedUser
  describe('createBlockedUser', () => {
    // Тестирование, что метод createBlockedUser успешно создаёт заблокированного пользователя
    it('должен создавать заблокированного пользователя', async () => {
      const mockCreateBlockedUserInput: CreateBlockedUserInput = {
        userId: 1,
      };
      jest.spyOn(service, 'createBlockedUser').mockResolvedValue(mockBlockedUser);
      const result = await resolver.createBlockedUser(mockCreateBlockedUserInput);
      expect(result).toEqual(mockBlockedUser);
    });
    // Тестирование, что метод createBlockedUser выбрасывает ошибку при неудачном создании
    it('должен выбрасывать ошибку при неудачном создании', async () => {
      const mockCreateBlockedUserInput: CreateBlockedUserInput = {
        userId: 1,
      };
      jest.spyOn(service, 'createBlockedUser').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.createBlockedUser(mockCreateBlockedUserInput)).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода deleteBlockedUser
  describe('deleteBlockedUser', () => {
    // Тестирование, что метод deleteBlockedUser успешно удаляет заблокированного пользователя
    it('должен удалять заблокированного пользователя', async () => {
      jest.spyOn(service, 'deleteBlockedUser').mockResolvedValue(mockBlockedUser);
      const result = await resolver.deleteBlockedUser(2);
      expect(result).toEqual(mockBlockedUser);
    });
    // Тестирование, что метод deleteBlockedUser выбрасывает NotFoundException при удалении несуществующего пользователя
    it('должен выбрасывать NotFoundException при удалении несуществующего заблокированного пользователя', async () => {
      jest.spyOn(service, 'deleteBlockedUser').mockRejectedValue(
        new NotFoundException('Заблокированный пользователь с id 2 не найден'),
      );
      await expect(resolver.deleteBlockedUser(2)).rejects.toThrow(
        new NotFoundException('Заблокированный пользователь с id 2 не найден'),
      );
    });
  });
});