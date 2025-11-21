// src/modules/blocked-user/entities/message.entity.ts

import { Field, Int, ObjectType } from '@nestjs/graphql'
import { IsDate, IsInt, IsPositive, IsString } from 'class-validator'
import { User } from '../../user/entities/user.entity'
import { BlockedUser } from './blocked-user.entity'

@ObjectType()
export class Massage {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field()
  @IsString()
  textMassage: string;

  @Field(() => String) // Изменено на String для совместимости
  statusMassage: string; // Теперь просто string

  @Field()
  @IsDate()
  createdAt: Date;

  @Field()
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  userId: number;

  @Field(() => User, { nullable: true })
  User?: User;

  @Field(() => Int, { nullable: true })
  @IsInt()
  @IsPositive()
  blockedUserId?: number;

  @Field(() => BlockedUser, { nullable: true })
  blockedUser?: BlockedUser;
}