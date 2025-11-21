// Типы для использования в GraphQL-схемах
import {
  ObjectType,
  Field,
  Int
} from '@nestjs/graphql';
// Валидация полей
import {
  IsDate,
  IsInt,
  IsPositive,
} from 'class-validator';
// Сущность певец
import { Singer } from '../../singer/entities/singer.entity'
// Сущность Язык
import { Language } from '../../language/entities/language.entity';

@ObjectType()
export class SingerLanguage {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field()
  @IsDate()
  createdAt: Date;

  @Field()
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  singerId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  languageId: number;

  @Field(() => Singer, { nullable: true })
  Singer?: Singer;

  @Field(() => Language, { nullable: true })
  Language?: Language;
}
