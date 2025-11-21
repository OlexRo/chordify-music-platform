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
export class CreateSingerLanguageInput {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  singerId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  languageId: number
}
