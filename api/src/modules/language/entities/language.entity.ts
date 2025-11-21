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
  Length,
} from 'class-validator'
import { SingerLanguage } from 'src/modules/singer-language/entities/singer-language.entity'

@ObjectType()
export class Language {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field({ nullable: true })
  @IsNotEmpty()
  @Length(1, 100)
  titleLanguage: string;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => [SingerLanguage], { nullable: true })
  SingerLanguage?: SingerLanguage[];
}