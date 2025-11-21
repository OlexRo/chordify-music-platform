// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
// Сервис для работы с певцами
import { SingerService } from './singer.service'
// Модели Prisma
import { Singer } from './entities/singer.entity'
// DTO для передачи данных при создании певца
import { CreateSingerInput } from './dto/create-singer.input'
// DTO для передачи данных при обновлении певца
import { UpdateSingerInput } from './dto/update-singer.input'
// Работа с файлами в graphQL
import {
  FileUpload,
  GraphQLUpload
} from 'graphql-upload-minimal'
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
// Guard для проверки ролей
// Роли пользователей

@Resolver(() => Singer)
export class SingerResolver {
  constructor(private readonly singerService: SingerService) {}

  // Запрос на получение всех певцов
  @Query(() => [Singer], { name: 'singers' })
  async findAllSingers() {
    return await this.singerService.findAllSingers();
  };

  // Запрос на получение певца по id
  @Query(() => Singer, { name: 'singer' })
  async findOneSinger(@Args('singerId', { type: () => Int }) singerId: number) {
    return await this.singerService.findOneSinger(singerId);
  };

  @Query(() => [Singer], { name: 'recommendedSingers' })
  async getRecommendedSingers(
    @Args('userId', { type: () => Int }) userId: number
  ) {
    return this.singerService.findRecommendedSingers(userId);
  }

  // Мутация на создания нового певца
  @Mutation(() => Singer, { name: 'createSinger' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.user]))
  async createSinger(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('createSingerInput') createSingerInput: CreateSingerInput,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload
  ): Promise<Singer> {
    return this.singerService.createSinger(
      userId,
      createSingerInput,
      file
    );
  };

  // Мутация на обновление певца
  @Mutation(() => Singer, { name: 'updateSinger' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.singer]))
  async updateSinger(
    @Args('singerId', { type: () => Int }) singerId: number,
    @Args('updateSingerInput') updateSingerInput: UpdateSingerInput,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload
  ): Promise<Singer> {
    return this.singerService.updateSinger(
      singerId,
      updateSingerInput,
      file
    );
  };

  // Мутация на удаления певца
  @Mutation(() => Singer, { name: 'deleteSinger' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.singer, UserRole.admin, UserRole.superAdmin]))
  async delete(@Args( 'singerId', { type: () => Int }) singerId: number) {
    return await this.singerService.deleteSinger(singerId);
  };

  // Мутация на изменение статуса певца
  @Mutation(() => Singer, { name: 'createSingerStatus' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin, UserRole.superAdmin]))
  async createSingerStatus(
    @Args('singerId', { type: () => Int }) singerId: number,
  ): Promise<Singer> {
    return await this.singerService.createSingerStatus(singerId);
  };
}
