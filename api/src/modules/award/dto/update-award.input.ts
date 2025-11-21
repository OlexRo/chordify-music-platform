// Типы для использования в GraphQL-схемах
import {
  Field,
  InputType
} from '@nestjs/graphql'
// Валидация полей
import {
  IsNotEmpty,
  Length
} from 'class-validator'

@InputType()
export class UpdateAwardInput {
  @Field()
  @IsNotEmpty()
  @Length(1, 100)
  titleAward: string;
}
