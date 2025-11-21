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
  IsPositive,
} from 'class-validator'
// Сущность пользователь
import { User } from '../../user/entities/user.entity'
import { Massage } from './message.entity'

@ObjectType()
export class BlockedUser {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;

  @Field(() => User, { nullable: true })
  User?: User;

  @Field(() => [Massage], { nullable: true })
  messages?: Massage[];
}
