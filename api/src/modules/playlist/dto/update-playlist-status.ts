// Типы для использования в GraphQL-схемах
import {
  Field,
  InputType, Int,
} from '@nestjs/graphql';
// Валидация полей
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsPositive,
} from 'class-validator';
// Список статусов для плейлистов
import { PlaylistStatus } from '../entities/playlist.entity';

@InputType()
export class UpdatePlaylistStatusInput {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => PlaylistStatus, { defaultValue: PlaylistStatus.private })
  @IsNotEmpty()
  @IsEnum(PlaylistStatus)
  statusPlaylist: PlaylistStatus;
}