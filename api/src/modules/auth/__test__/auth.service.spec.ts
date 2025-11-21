// Импорт необходимых модулей для тестирования
import {Test, TestingModule} from '@nestjs/testing';
// Резолвер для обработки GraphQL запросов
import {AuthResolver} from '../auth.resolver';
// Сервис аутентификации
import {AuthService} from '../auth.service';
// Для возврата структуры с токенами аутентификации
import {AuthResponse} from '../dto/auth-response';
// DTO для передачи данных при обновлении пользователя
import {CreateAuthInput} from '../dto/create-auth.input';
// DTO для передачи данных при входе пользователя
import {LoginUserInput} from '../dto/login-user.input';
// Роли пользователей
import { UserRole } from '../../user/entities/user.entity';

describe('AuthResolver', () => {
  // Переменная для экземпляра UserResolve
  let resolver: AuthResolver;
  // Переменная для экземпляра UserService
  let authService: AuthService;

  // Мок AuthService для тестирования
  const mockAuthService = {
    register: jest.fn((createUserInput: CreateAuthInput): AuthResponse => ({
      accessToken: 'mockAccessToken'
    })),
    login: jest.fn((loginUserInput: LoginUserInput): AuthResponse => ({
      accessToken: 'mockAccessToken'
    })),
    updatePassword: jest.fn(async (userId: number, currentPassword: string, newPassword: string) => ({
      id: userId,
      userName: 'testuser',
      email: 'testuser@example.com',
      hashedPassword: 'hashedNewPassword',
    })),
    requestPasswordReset: jest.fn(async (email: string) => 'mockResetToken'),
    resetPassword: jest.fn(async (resetToken: string, newPassword: string) => {}),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthResolver,
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();
    // Получение экземпляров resolver и service из модуля
    resolver = module.get<AuthResolver>(AuthResolver);
    authService = module.get<AuthService>(AuthService);
  });

  it('должен быть определен', () => {
    expect(resolver).toBeDefined();
  });

  describe('register', () => {
    it('должен вызывать метод register в AuthService и возвращать AuthResponse', async () => {
      const createUserInput: CreateAuthInput  = {
        userName: 'testuser',
        password: 'testpassword',
        email: 'testuser@example.com',
        role: UserRole.user
      };

      const result = await resolver.register(createUserInput);
      expect(result).toEqual({
        accessToken: 'mockAccessToken'
      });
      expect(authService.register).toHaveBeenCalledWith(createUserInput);
    });
  });

  describe('login', () => {
    it('должен вызывать метод login в AuthService и возвращать AuthResponse', async () => {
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
    it('должен вызывать метод updatePassword в AuthService и возвращать обновленного пользователя', async () => {
      const updatePasswordInput = {
        id: 1,
        currentPassword: 'currentPassword',
        newPassword: 'newPassword',
      };

      const result = await resolver.updatePassword(updatePasswordInput);
      expect(result).toEqual({
        id: updatePasswordInput.id,
        userName: 'testuser',
        email: 'testuser@example.com',
        hashedPassword: 'hashedNewPassword',
      });
      expect(authService.updatePassword).toHaveBeenCalledWith(
        updatePasswordInput.id,
        updatePasswordInput.currentPassword,
        updatePasswordInput.newPassword,
      );
    });
  });

  describe('requestPasswordReset', () => {
    it('должен вызывать метод requestPasswordReset в AuthService и возвращать true', async () => {
      const email = 'testuser@example.com';

      const result = await resolver.requestPasswordReset(email);
      expect(result).toEqual(true);
      expect(authService.requestPasswordReset).toHaveBeenCalledWith(email);
    });
  });

  describe('resetPassword', () => {
    it('должен вызывать метод resetPassword в AuthService и выполнять сброс пароля', async () => {
      const resetToken = 'mockResetToken';
      const newPassword = 'newPassword';

      await resolver.resetPassword(resetToken, newPassword);
      expect(authService.resetPassword).toHaveBeenCalledWith(resetToken, newPassword);
    });
  });
});
