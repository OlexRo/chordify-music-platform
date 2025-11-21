// Типы для использования в GraphQL-схемах
import {
  Field,
  Int,
  ObjectType
} from '@nestjs/graphql'
// Валидация полей
import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsPositive,
  Length
} from 'class-validator'

@ObjectType()
export class Award {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field()
  @IsNotEmpty()
  @Length(1, 100)
  titleAward: string;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;
}
