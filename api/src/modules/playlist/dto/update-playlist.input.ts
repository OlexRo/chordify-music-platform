// Типы для использования в GraphQL-схемах
import {
  Field,
  InputType, Int,
} from '@nestjs/graphql';
// Валидация полей
import {
  IsEnum,
  IsNotEmpty,
  Length,
} from 'class-validator';
// Список статусов для плейлистов
import { PlaylistStatus } from '../entities/playlist.entity';

@InputType()
export class UpdatePlaylistInput {
  @Field({ nullable: true })
  @IsNotEmpty()
  @Length(1, 100)
  titlePlaylist: string;

  @Field(() => PlaylistStatus, { defaultValue: PlaylistStatus.private })
  @IsNotEmpty()
  @IsEnum(PlaylistStatus)
  statusPlaylist: PlaylistStatus;

  @Field(() => String, { nullable: true })
  @IsNotEmpty()
  @Length(1)
  descriptionPlaylist?: string;
}
