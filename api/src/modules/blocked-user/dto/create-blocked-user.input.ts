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
export class CreateBlockedUserInput {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;
}
