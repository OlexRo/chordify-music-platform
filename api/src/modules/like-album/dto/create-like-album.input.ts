// Типы для использования в GraphQL-схемах
import {
  InputType,
  Field,
  Int
} from '@nestjs/graphql';
// Валидация полей
import {
  IsInt,
  IsPositive,
} from 'class-validator';

@InputType()
export class CreateLikeAlbumInput {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  albumId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;
}
