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
// Сущность Award
import { Award } from '../../award/entities/award.entity';

@ObjectType()
export class SingerAward {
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
  awardId: number;

  @Field(() => Singer, { nullable: true })
  Singer?: Singer;

  @Field(() => Award, { nullable: true })
  Award?: Award;
}
