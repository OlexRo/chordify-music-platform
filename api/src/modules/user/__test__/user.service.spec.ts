// Импортируем необходимые модули для тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Сервис, который будет тестироваться
import { UserService } from '../user.service';
// Prisma сервис для работы с базой данных
import { PrismaService } from '../../../../prisma/prisma.service';
// Исключения, которые могут быть выброшены
import { NotFoundException, BadRequestException } from '@nestjs/common';
// Роли пользователей
import { UserRole } from '../entities/user.entity';
// Тип для загрузки файлов
import { FileUpload } from 'graphql-upload-minimal';
// Утилита для сохранения фото пользователя
import { saveUserPhotoUtils } from '../../../common/utils/saveUserPhotoUtils';

// Мокируем весь модуль saveUserPhotoUtils
jest.mock('../../../common/utils/saveUserPhotoUtils');

// Описание группы тестов для UserService
describe('UserService', () => {
  let service: UserService; // Экземпляр UserService
  let prisma: PrismaService; // Экземпляр PrismaService

  // Мок-данные для списка пользователей
  const mockUsers = [
    {
      id: 1,
      name: 'User 1',
      role: UserRole.user,
      photoPath: 'path/to/photo1.jpg',
    },
    {
      id: 2,
      name: 'User 2',
      role: UserRole.singer,
      photoPath: 'path/to/photo2.jpg',
    },
  ];

  // Мок-данные для одного пользователя
  const mockUser = {
    id: 1,
    name: 'User 1',
    role: UserRole.user,
    photoPath: 'path/to/photo1.jpg',
  };

  // Мок-данные для певца
  const mockSinger = {
    id: 1,
    userId: 1,
    albums: [],
  };

  // Подготовка модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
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
            singer: {
              findUnique: jest.fn(), // Мок метода findUnique для певцов
            },
          },
        },
      ],
    }).compile(); // Компиляция модуля
    // Получение экземпляров сервисов из модуля
    service = module.get<UserService>(UserService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  // Проверка, что сервис пользователей определен
  it('должен быть определен', () => {
    expect(service).toBeDefined();
  });

  // Группа тестов для метода findAllUsers
  describe('findAllUsers', () => {
    // Тестирование, что метод findAllUsers возвращает массив пользователей
    it('должен возвращать массив пользователей', async () => {
      (prisma.user.findMany as jest.Mock).mockResolvedValue(mockUsers);
      const result = await service.findAllUsers();
      expect(result).toEqual(mockUsers);
      expect(prisma.user.findMany).toHaveBeenCalledTimes(1);
    });
    // Тестирование, что метод findAllUsers выбрасывает ошибку при неизвестной ошибке
    it('должен выбрасывать ошибку при неизвестной ошибке', async () => {
      (prisma.user.findMany as jest.Mock).mockRejectedValue(new Error('Ошибка'));
      await expect(service.findAllUsers()).rejects.toThrow('Ошибка');
    });
  });

  // Группа тестов для метода findOneUser
  describe('findOneUser', () => {
    // Тестирование, что метод findOneUser возвращает пользователя по id
    it('должен возвращать пользователя по id', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      const result = await service.findOneUser(1);
      expect(result).toEqual({ ...mockUser, singers: [] });
      expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод findOneUser возвращает пользователя с информацией о певце, если роль singer
    it('должен возвращать пользователя с информацией о певце, если роль singer', async () => {
      const mockUserWithSinger = { ...mockUser, role: UserRole.singer, Singer: [mockSinger] };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUserWithSinger);
      const result = await service.findOneUser(1);
      expect(result).toEqual({ ...mockUserWithSinger, singers: [mockSinger] });
    });
    // Тестирование, что метод findOneUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.findOneUser(1)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода updateUser
  describe('updateUser', () => {
    // Тестирование, что метод updateUser обновляет пользователя
    it('должен обновлять пользователя', async () => {
      const updateUserInput = { userName: 'updatedUser', name: 'Updated User' };
      const updatedUser = { ...mockUser, ...updateUserInput };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(updatedUser);
      (saveUserPhotoUtils as jest.Mock).mockResolvedValue('path/to/updatedPhoto.jpg');
      const result = await service.updateUser(1, updateUserInput, {} as FileUpload);
      expect(result).toEqual(updatedUser);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { ...updateUserInput, photoPath: 'path/to/updatedPhoto.jpg' },
      });
    });
    // Тестирование, что метод updateUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      const updateUserInput = { userName: 'updatedUser' };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.updateUser(1, updateUserInput, {} as FileUpload)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода deleteUser
  describe('deleteUser', () => {
    // Тестирование, что метод deleteUser удаляет пользователя
    it('должен удалять пользователя', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.delete as jest.Mock).mockResolvedValue(mockUser);
      const result = await service.deleteUser(1);
      expect(result).toEqual(mockUser);
      expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
    // Тестирование, что метод deleteUser выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.deleteUser(1)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода changeUserRole
  describe('changeUserRole', () => {
    // Тестирование, что метод changeUserRole изменяет роль пользователя
    it('должен изменять роль пользователя', async () => {
      const updatedUser = { ...mockUser, role: UserRole.singer };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue(updatedUser);
      const result = await service.changeUserRole(1, UserRole.singer);
      expect(result).toEqual(updatedUser);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { role: UserRole.singer },
      });
    });
    // Тестирование, что метод changeUserRole выбрасывает NotFoundException, если пользователь не найден
    it('должен выбрасывать NotFoundException, если пользователь не найден', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.changeUserRole(1, UserRole.singer)).rejects.toThrow(
        new NotFoundException('Пользователь с id 1 не найден'),
      );
    });
  });

  // Группа тестов для метода uploadPhotoUser
  describe('uploadPhotoUser', () => {
    // Тестирование, что метод uploadPhotoUser загружает фото пользователя
    it('должен загружать фото пользователя', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (saveUserPhotoUtils as jest.Mock).mockResolvedValue('path/to/newPhoto.jpg');
      (prisma.user.update as jest.Mock).mockResolvedValue({ ...mockUser, photoPath: 'path/to/newPhoto.jpg' });
      const result = await service.uploadPhotoUser(1, {} as FileUpload);
      expect(result).toBe(true);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { photoPath: 'path/to/newPhoto.jpg' },
      });
    });
    // Тестирование, что метод uploadPhotoUser выбрасывает BadRequestException, если пользователь не найден
    it('должен выбрасывать BadRequestException, если пользователь не найден', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(service.uploadPhotoUser(1, {} as FileUpload)).rejects.toThrow(
        new BadRequestException('Пользователь с id 1 не найден'),
      );
    });
  });
});