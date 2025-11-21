// Модуль для создания тестовой среды и модульного тестирования
import {
  Test,
  TestingModule
} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import { AuthResolver } from '../auth.resolver';
// Сервис аутентификации
import { AuthService } from '../auth.service';
// Импорт DTO для передачи данных при создании пользователя
import { CreateAuthInput } from '../dto/create-auth.input';
// DTO для передачи данных при входе пользователя
import { LoginUserInput } from '../dto/login-user.input';
// Для возврата структуры с токенами аутентификации
import { AuthResponse } from '../dto/auth-response';
// DTO для обновления пароля
import { UpdatePasswordInput } from '../dto/update-password.input';
// Роли пользователей
import { UserRole } from '../../user/entities/user.entity';

describe('AuthResolver', () => {
  let resolver: AuthResolver;
  let authService: AuthService;

  // Моковый сервис аутентификации
  const mockAuthService = {
    register: jest.fn((createUserInput: CreateAuthInput): AuthResponse => ({
      accessToken: 'mockAccessToken'
    })),
    login: jest.fn((loginUserInput: LoginUserInput): AuthResponse => ({
      accessToken: 'mockAccessToken'
    })),
    updatePassword: jest.fn((
      userId: string, currentPassword: string, newPassword: string) => true),
    requestPasswordReset: jest.fn((email: string) => true),
    resetPassword: jest.fn((resetToken: string, newPassword: string) => true),
  };

  // Настройка тестового модуля перед каждым тестом
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthResolver,
        // Используем мок вместо реального сервиса
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();
    // Инициализируем резолвер и сервис скомпилированными экземплярами
    resolver = module.get<AuthResolver>(AuthResolver);
    authService = module.get<AuthService>(AuthService);
  });

  it('Должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  describe('register', () => {
    it('должен вызвать метод register AuthService и вернуть AuthResponse', async () => {
      const createUserInput: CreateAuthInput = {
        userName: 'testuser',
        password: 'testpassword',
        email: 'testuser@example.com',
        role: UserRole.user,
      };
      const result = await resolver.register(createUserInput);
      expect(result).toEqual({
        accessToken: 'mockAccessToken'
      });
      expect(authService.register).toHaveBeenCalledWith(createUserInput);
    });
  });

  describe('login', () => {
    it('Должен вызвать метод login AuthService и вернуть AuthResponse', async () => {
      const loginUserInput: LoginUserInput = {
        email: 'testuser@example.com',
        password: 'testpassword',
      };
      const result = await resolver.login(loginUserInput);
      expect(result).toEqual({
        accessToken: 'mockAccessToken'
      });
      expect(authService.login).toHaveBeenCalledWith(loginUserInput);
    });
  });

  describe('updatePassword', () => {
    it('должен вызвать метод updatePassword AuthService и вернуть true', async () => {
      const updatePasswordInput: UpdatePasswordInput = {
        id: 12345,
        currentPassword: 'oldpassword',
        newPassword: 'newpassword',
      };
      const result = await resolver.updatePassword(updatePasswordInput);
      expect(result).toBe(true);
      expect(authService.updatePassword).toHaveBeenCalledWith(
        updatePasswordInput.id,
        updatePasswordInput.currentPassword,
        updatePasswordInput.newPassword,
      );
    });
  });

  describe('requestPasswordReset', () => {
    it('должен вызвать метод requestPasswordReset AuthService и вернуть true', async () => {
      const email = 'testuser@example.com';
      const result = await resolver.requestPasswordReset(email);
      expect(result).toBe(true);
      expect(authService.requestPasswordReset).toHaveBeenCalledWith(email);
    });
  });

  describe('resetPassword', () => {
    it('должен вызвать метод resetPassword AuthService и вернуть true', async () => {
      const resetToken = 'mockResetToken';
      const newPassword = 'newPassword123';
      const result = await resolver.resetPassword(resetToken, newPassword);
      expect(result).toBe(true);
      expect(authService.resetPassword).toHaveBeenCalledWith(resetToken, newPassword);
    });
  });
});
