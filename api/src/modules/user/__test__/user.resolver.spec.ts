// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Модуль для работы с загрузкой файлов в GraphQL
import { FileUpload } from 'graphql-upload-minimal';
// Резолвер для обработки GraphQL запросов, связанных с пользователями
import { UserResolver } from '../user.resolver';
// Сервис для работы с пользователями
import { UserService } from '../user.service';
// Сервис для работы с Prisma
import { PrismaService } from '../../../../prisma/prisma.service';
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../../guard/jwt-auth.guard';
// Проверка ошибок
import { NotFoundException } from '@nestjs/common';
// DTO для обновления данных пользователя
import { UpdateUserInput } from '../dto/update-user.input';
// DTO для изменения роли пользователя
import { ChangeUserRoleInput } from '../dto/update-user-role.input';
// Перечисление ролей пользователей
import { UserRole } from '../entities/user.entity';

// Описание тестов для UserResolver
describe('UserResolver', () => {

  // Переменная для экземпляра UserResolver
  let resolver: UserResolver;
  // Переменная для экземпляра UserService
  let service: UserService;

  // Мок-данные для списка пользователей
  const mockUsers = [
    {
      id: 1,
      userName: 'User 1',
      email: 'user1@example.com',
      role: UserRole.user,
      photoPath: '/path/to/photo.jpg',
      hashedPassword: 'hashedPassword123',
      resetPasswordToken: 'resetToken123',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Мок-данные для одного пользователя
  const mockUser = {
    id: 1,
    userName: 'User 1',
    email: 'user1@example.com',
    role: UserRole.user,
    photoPath: '/path/to/photo.jpg',
    hashedPassword: 'hashedPassword123',
    resetPasswordToken: 'resetToken123',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Перед каждым тестом инициализируется тестовый модуль
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        // Добавление UserResolver в провайдеры
        UserResolver,
        // Добавление UserService в провайдеры
        UserService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findMany: jest.fn(), // Мок метода findMany для пользователей
              findUnique: jest.fn(), // Мок метода findUnique для пользователей
              update: jest.fn(), // Мок метода update для пользователей
              delete: jest.fn(), // Мок метода delete для пользователей
            },
          },
        },
      ],
    })
      // Замена использования JwtAuthGuard на мок-данные для тестов
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<UserResolver>(UserResolver);
    service = module.get<UserService>(UserService);
  });

  // Тестирование, что resolver определён
  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  // Описание тестов для метода findAllUsers
  describe('findAllUsers', () => {
    // Тестирование, что метод findAllUsers возвращает список пользователей
    it('должен возвращать список пользователей', async () => {
      jest.spyOn(service, 'findAllUsers').mockResolvedValue(mockUsers);
      const result = await resolver.findAllUsers();
      expect(result).toEqual(mockUsers);
    });
    // Тестирование, что метод findAllUsers выбрасывает ошибку при неудачном запросе
    it('должен выбрасывать ошибку при неудачном запросе', async () => {
      jest.spyOn(service, 'findAllUsers').mockRejectedValue(new Error('Ошибка'));
      await expect(resolver.findAllUsers()).rejects.toThrow('Ошибка');
    });
  });

  // Описание тестов для метода findOneUser
  describe('findOneUser', () => {
    // Тестирование, что метод findOneUser возвращает пользователя по id
    it('должен возвращать пользователя по id', async () => {
      jest.spyOn(service, 'findOneUser').mockResolvedValue(mockUser);
      const result = await resolver.findOneUser(1);
      expect(result).toEqual(mockUser);
    });
    // Тестирование, что метод findOneUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(service, 'findOneUser').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден')
      );
      await expect(resolver.findOneUser(1)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден')
      );
    });
  });

  // Описание тестов для метода updateUser
  describe('updateUser', () => {
    // Тестирование, что метод updateUser обновляет пользователя
    it('должен обновлять пользователя', async () => {
      const updateUserInput: UpdateUserInput = {
        userName: 'User 1',
      };
      jest.spyOn(service, 'updateUser').mockResolvedValue(mockUser);
      const result = await resolver.updateUser(1, updateUserInput, null);
      expect(result).toEqual(mockUser);
    });
    // Тестирование, что метод updateUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(service, 'updateUser').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден')
      );
      await expect(resolver.updateUser(1, {} as UpdateUserInput, null)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден')
      );
    });
  });

  // Описание тестов для метода deleteUser
  describe('deleteUser', () => {
    // Тестирование, что метод deleteUser удаляет пользователя
    it('должен удалять пользователя', async () => {
      jest.spyOn(service, 'deleteUser').mockResolvedValue(mockUser);
      const result = await resolver.deleteUser(1);
      expect(result).toEqual(mockUser);
    });
    // Тестирование, что метод deleteUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(service, 'deleteUser').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден')
      );
      await expect(resolver.deleteUser(1)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден')
      );
    });
  });

  // Описание тестов для метода changeUserRole
  describe('changeUserRole', () => {
    // Тестирование, что метод changeUserRole изменяет роль пользователя
    it('должен изменять роль пользователя', async () => {
      const changeUserRoleInput: ChangeUserRoleInput = {
        id: 1,
        role: UserRole.admin,
      };
      jest.spyOn(service, 'changeUserRole').mockResolvedValue(mockUser);
      const result = await resolver.changeUserRole(changeUserRoleInput);
      expect(result).toEqual(mockUser);
    });
    // Тестирование, что метод changeUserRole выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(service, 'changeUserRole').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден')
      );
      await expect(resolver.changeUserRole({ id: 1, role: UserRole.admin })).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден')
      );
    });
  });

  // Описание тестов для метода uploadPhotoUser
  describe('uploadPhotoUser', () => {
    // Тестирование, что метод uploadPhotoUser загружает фото пользователя
    it('должен загружать фото пользователя', async () => {
      jest.spyOn(service, 'uploadPhotoUser').mockResolvedValue(true);
      const result = await resolver.uploadPhotoUser(1, {} as FileUpload);
      expect(result).toBeTruthy();
    });
    // Тестирование, что метод uploadPhotoUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      jest.spyOn(service, 'uploadPhotoUser').mockRejectedValue(
        new NotFoundException('Пользователь с id 1 не найден')
      );
      await expect(resolver.uploadPhotoUser(1, {} as FileUpload)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден')
      );
    });
  });
});