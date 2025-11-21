// Типы для использования в GraphQL-схемах
import {
  ObjectType,
  Field,
  Int
} from '@nestjs/graphql';
// Валидация полей
import {
  IsBoolean, IsDate,
  IsInt,
  IsPositive,
} from 'class-validator';
// Сущность певец
import { Singer } from '../../singer/entities/singer.entity'

@ObjectType()
export class LikeSinger {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => Boolean, {defaultValue: true})
  @IsBoolean()
  flag: boolean;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  singerId: number;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;

  @Field(() => Singer, { nullable: true })
  Singer?: Singer;
}
