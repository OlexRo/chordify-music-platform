// Для работы с GraphQL
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver
} from '@nestjs/graphql'
import { DownloadService } from './download.service'
// Модели Prisma
import { Download } from './entities/download.entity'
// DTO для передачи данных при добавлении песни в скаченное
import { CreateDownloadInput } from './dto/create-download.input'
// Использование Guard
import { UseGuards } from '@nestjs/common'
// Guard для проверки JWT токена и обеспечения безопасности маршрутов
import { JwtAuthGuard } from '../../guard/jwt-auth.guard'

@Resolver(() => Download)
export class DownloadResolver {
  constructor(private readonly downloadService: DownloadService) {}

    // Запрос для получения всех избранных альбомов
    @Query(() => [Download])
    async findAllDownloadGlobal(): Promise<Download[]> {
      return this.downloadService.findAllDownloadGlobal();
    };

  // Запрос для получения всех избранных альбомов
  @Query(() => [Download])
  // @UseGuards(JwtAuthGuard)
  async findAllDownload(
    @Args('userId', { type: () => Int }) userId: number
  ): Promise<Download[]> {
    return this.downloadService.findAllDownload(userId);
  };

  // Мутация для добавления альбома в избранное
  @Mutation(() => Download)
  // @UseGuards(JwtAuthGuard)
  async createDownload(
    @Args('createDownloadInput') createDownload: CreateDownloadInput,
  ): Promise<Download> {
    return this.downloadService.createDownload(createDownload);
  };

  // Мутация для удаления альбома из избранного
  @Mutation(() => Download)
  @UseGuards(JwtAuthGuard)
  async deleteDownload(
    @Args('userId', { type: () => Int }) userId: number,
    @Args('songId', { type: () => Int }) songId: number,
  ): Promise<Download> {
    return this.downloadService.deleteDownload(
      userId,
      songId
    );
  };
}
