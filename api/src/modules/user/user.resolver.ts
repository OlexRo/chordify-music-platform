// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с пользователями
import { UserService } from './user.service'
// Модели Prisma
import { User } from './entities/user.entity'
// DTO для передачи данных при обновлении пользователя
import { UpdateUserInput } from './dto/update-user.input'
// DTO для передачи данных при обновлении роли
import { ChangeUserRoleInput } from './dto/update-user-role.input'
// Работа с файлами в graphQL
import {
  FileUpload,
  GraphQLUpload
} from 'graphql-upload-minimal'
// Использование Guard
import { UseGuards } from '@nestjs/common'
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard'

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  // Запрос на получение всех пользователей
  @Query(() => [User], { name: 'users' })
  async findAllUsers() {
    return await this.userService.findAllUsers();
  };

  // Запрос на получение пользователя по id
  @Query(() => User, { name: 'user' })
  // @UseGuards(JwtAuthGuard)
  async findOneUser(@Args('userId', { type: () => Int }) userId: number) {
    return await this.userService.findOneUser(userId);
  };

  // Мутация на обновление пользователя
  @Mutation(() => User, { name: 'updateUser' })
  @UseGuards(JwtAuthGuard)
  async updateUser(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('updateUserInput') updateUserInput: UpdateUserInput,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file: FileUpload,
  ) {
    return this.userService.updateUser(
      userId,
      updateUserInput,
      file
    );
  };

  // Мутация на удаление пользователя
  @Mutation(() => User, { name: 'deleteUser' })
  // @UseGuards(JwtAuthGuard)
  async deleteUser(@Args( 'userId', { type: () => Int }) userId: number ) {
    return this.userService.deleteUser(userId);
  };

  // Мутация для смены роли пользователя
  @Mutation(() => User, { name: 'changeUserRole' })
  // @UseGuards(JwtAuthGuard)
  async changeUserRole(@Args('changeUserRoleInput') changeUserRoleInput: ChangeUserRoleInput) {
    const {
      id: userId,
      role
    } = changeUserRoleInput;
    return this.userService.changeUserRole(
      userId,
      role
    );
  };

  // // Мутация для добавления фото пользователя
  // @Mutation(() => Boolean, { name: 'uploadPhotoUser' })
  // // @UseGuards(JwtAuthGuard)
  // async uploadPhotoUser(
  //   @Args('userId') userId: number,
  //   @Args('file', { type: () => GraphQLUpload }) file: FileUpload
  // ): Promise<boolean> {
  //   return await this.userService.uploadPhotoUser(
  //     userId,
  //     file
  //   );
  // };
}