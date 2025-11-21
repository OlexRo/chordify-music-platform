// Типы для использования в GraphQL-схемах
import {
  InputType,
  Field,
  Int
} from '@nestjs/graphql';
// Валидация полей
import {
  IsDate,
  IsInt,
  IsPositive,
} from 'class-validator';

@InputType()
export class CreateHistoryInput {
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
}
