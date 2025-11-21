// Типы для использования в GraphQL-схемах
import {
  ObjectType,
  Field,
  Int
} from '@nestjs/graphql';
// Валидация полей
import {
  IsBoolean, IsDate,
  IsInt,
  IsPositive,
} from 'class-validator';
// Сущность песня
import { Song } from '../../song/entities/song.entity'

@ObjectType()
export class History {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => Boolean, {defaultValue: true})
  @IsBoolean()
  flag: boolean;

  @Field({defaultValue: true})
  @IsDate()
  createdAt: Date;

  @Field({defaultValue: true})
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  songId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;

  @Field(() => Song, { nullable: true })
  Song?: Song;
}
