// Импорты для работы с GraphQL
import {
  Args,
  Mutation,
  Resolver,
} from '@nestjs/graphql'
// Сервис аутентификации
import { AuthService } from './auth.service'
// Для возврата структуры с токенами аутентификации
import { AuthResponse } from './dto/auth-response'
// DTO для передачи данных при создании пользователя
import { CreateAuthInput } from './dto/create-auth.input'
// DTO для передачи данных при входе пользователя
import { LoginUserInput } from './dto/login-user.input'
// DTO для передачи данных при обновлении пользователя
import { UpdatePasswordInput } from './dto/update-password.input'
// Модель пользователя из Prisma
import { User } from '../user/entities/user.entity'
import { YandexAuthInput } from './dto/yandex-auth.input'

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  // Мутация для регистрации
  @Mutation(() => AuthResponse)
  async register(@Args('createUserInput') createUserInput: CreateAuthInput) {
    return await this.authService.register(createUserInput);
  };

  // Мутация для авторизации
  @Mutation(() => AuthResponse)
  async login(@Args('loginUserInput') loginUserInput: LoginUserInput) {
    return await this.authService.login(loginUserInput);
  };

  // Мутация для обновления пароля
  @Mutation(() => User)
  async updatePassword(@Args('updatePasswordInput') updatePasswordInput: UpdatePasswordInput) {
    const {
      id,
      currentPassword,
      newPassword
    } = updatePasswordInput;
    return this.authService.updatePassword(
      id,
      currentPassword,
      newPassword
    );
  };

  // Мутация для отправки токена для смены пароля
  @Mutation(() => Boolean)
  async requestPasswordReset(@Args('email') email: string): Promise<boolean> {
    await this.authService.requestPasswordReset(email);
    return true;
  };

  // Мутация для сброса пароля
  @Mutation(() => Boolean)
  async resetPassword(
    @Args('resetToken') resetToken: string,
    @Args('newPassword') newPassword: string,
  ): Promise<boolean> {
    await this.authService.resetPassword(
      resetToken,
      newPassword
    );
    return true;
  };

  @Mutation(() => AuthResponse)
  async yandexAuth(@Args('yandexAuthInput') yandexAuthInput: YandexAuthInput) {
    return await this.authService.yandexAuth(yandexAuthInput.code);
  }
}
