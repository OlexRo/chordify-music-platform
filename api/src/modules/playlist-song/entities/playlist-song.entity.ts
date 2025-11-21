// Типы для использования в GraphQL-схемах
import {
  ObjectType,
  Field,
  Int
} from '@nestjs/graphql';
// Валидация полей
import {
  IsDate,
  IsInt,
  IsPositive,
} from 'class-validator';
// Сущность песня
import { Song } from '../../song/entities/song.entity'

@ObjectType()
export class PlaylistSong {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field()
  @IsDate()
  createdAt: Date;

  @Field()
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  songId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  playlistId: number;

  @Field(() => Song, { nullable: true })
  Song?: Song;
}
