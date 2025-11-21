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
import { Country } from '../../country/entities/country.entity';

// Объектный тип SingerCountry для GraphQL
@ObjectType()
export class SingerCountry {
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
  countryId: number;

  @Field(() => Singer, { nullable: true })
  Singer?: Singer;

  @Field(() => Country, { nullable: true })
  Country?: Country;
}