// Основной декоратор для создания модулей
import { Module } from '@nestjs/common'
// Для работы с переменными окружения
import { ConfigModule } from '@nestjs/config'
import configuration from '../../configuration'
// GraphQL модуль для интеграции GraphQL в приложение
import { GraphQLModule } from '@nestjs/graphql'
// Драйвера Apollo для работы с GraphQL через Apollo Server
import {
  ApolloDriver,
  ApolloDriverConfig
} from '@nestjs/apollo'
// Для доступа к базе данных через Prisma ORM
import { PrismaService } from '../../../prisma/prisma.service'
// Доступ к файловой системе компьютера
import { join } from 'path'
// Сторонние модули
import { HttpModule } from '@nestjs/axios'
import { AlbumModule } from '../album/album.module'
import { AuthModule } from '../auth/auth.module'
import { AwardModule } from '../award/award.module'
import { BlockedUserModule } from '../blocked-user/blocked-user.module'
import { CountryModule } from '../country/country.module'
import { DislikeSongModule } from '../dislike-song/dislike-song.module'
import { DownloadModule } from '../download/download.module'
import { GenreModule } from '../genre/genre.module'
import { HistoryModule } from '../history/history.module'
import { LanguageModule } from '../language/language.module'
import { LikeAlbumModule } from '../like-album/like-album.module'
import { LikeSingerModule } from '../like-singer/like-singer.module'
import { LikeSongModule } from '../like-song/like-song.module'
import { PlaylistSongModule } from '../playlist-song/playlist-song.module'
import { PlaylistModule } from '../playlist/playlist.module'
import { SingerAwardModule } from '../singer-award/singer-award.module'
import { SingerCountryModule } from '../singer-country/singer-country.module'
import { SingerLanguageModule } from '../singer-language/singer-language.module'
import { SingerModule } from '../singer/singer.module'
import { SongModule } from '../song/song.module'
import { UserModule } from '../user/user.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration]
    }),
    // Подключаем GraphQLModule с ApolloDriver
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      introspection: true,
    }),
    HttpModule,
    UserModule,
    AppModule,
    AuthModule,
    SingerModule,
    AuthModule,
    AlbumModule,
    GenreModule,
    SongModule,
    GenreModule,
    LikeAlbumModule,
    DownloadModule,
    SingerModule,
    LikeSongModule,
    DislikeSongModule,
    HistoryModule,
    CountryModule,
    LanguageModule,
    AwardModule,
    SingerAwardModule,
    SingerLanguageModule,
    SingerCountryModule,
    BlockedUserModule,
    PlaylistModule,
    PlaylistSongModule,
    LikeSingerModule,
  ],
  providers: [PrismaService],
  exports: [HttpModule],
})
export class AppModule {}
