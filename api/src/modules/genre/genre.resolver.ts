// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
import { GenreService } from './genre.service'
// Модели Prisma
import { Genre } from './entities/genre.entity'
// DTO для передачи данных при создании жанра
import { CreateGenreInput } from './dto/create-genre.input'
// DTO для передачи данных при обновлении жанра
import { UpdateGenreInput } from './dto/update-genre.input'
// Использование Guard
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
// Guard для проверки ролей
// Роли пользователей
// Работа с файлами в graphQL
import {
  FileUpload,
  GraphQLUpload
} from 'graphql-upload-minimal'

@Resolver(() => Genre)
export class GenreResolver {
  constructor(private readonly genreService: GenreService) {}

  // Запрос на получение всех жанров
  @Query(() => [Genre], { name: 'genres' })
  async findAllGenres() {
    return await this.genreService.findAllGenres();
  };

  @Query(() => [Genre], { name: 'genresNew' })
  async findAllGenresNew() {
    return await this.genreService.findAllGenresNew();
  };

  // Запрос на получение жанра по id
  @Query(() => Genre, { name: 'genre' })
  async findOneGenre(@Args('genreId', { type: () => Int }) genreId: number) {
    return await this.genreService.findOneGenre(genreId);
  };

  // Мутация на создание жанра
  @Mutation(() => Genre, { name: 'createGenre' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin, UserRole.superAdmin]))
  async createGenre(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('createGenreInput') createGenreInput: CreateGenreInput,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload
  ): Promise<Genre> {
    return this.genreService.createGenre(
      userId,
      createGenreInput,
      file
    );
  };

  // Мутация на обновление жанра
  @Mutation(() => Genre, { name: 'updateGenre' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin, UserRole.superAdmin]))
  async updateGenre(
    @Args('genreId', { type: () => Int }) genreId: number,
    @Args('updateGenreInput') updateGenreInput: UpdateGenreInput,
    @Args('file', { type: () => GraphQLUpload, nullable: true }) file?: FileUpload
  ): Promise<Genre> {
    return this.genreService.updateGenre(
      genreId,
      updateGenreInput,
      file
    );
  };

  // Мутация на удаление жанра
  @Mutation(() => Genre, { name: 'deleteGenre' })
  // @UseGuards(JwtAuthGuard, new RoleGuard([UserRole.admin, UserRole.superAdmin]))
  async deleteGenre(@Args('genreId', { type: () => Int }) genreId: number) {
    return await this.genreService.deleteGenre(genreId);
  };
}
