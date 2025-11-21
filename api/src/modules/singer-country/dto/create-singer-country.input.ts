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

// Входные данные для создания связи Singer и Country
@InputType()
export class CreateSingerCountryInput {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  singerId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  countryId: number;
}