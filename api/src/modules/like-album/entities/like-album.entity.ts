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
// Сущность альбом
import { Album } from '../../album/entities/album.entity';

@ObjectType()
export class LikeAlbum {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => Boolean, {defaultValue: true})
  @IsBoolean()
  flag: boolean;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  albumId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;

  @Field(() => Album, { nullable: true })
  Album?: Album;
}
