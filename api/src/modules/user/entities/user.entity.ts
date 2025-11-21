// Типы для использования в GraphQL-схемах
import {
  Field,
  Int,
  ObjectType,
  registerEnumType
} from '@nestjs/graphql'
// Валидация полей
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  Length
} from 'class-validator'
// Сущность певец
import { SingerCountry } from 'src/modules/singer-country/entities/singer-country.entity'
import { Song } from 'src/modules/song/entities/song.entity'
import { BlockedUser } from '../../blocked-user/entities/blocked-user.entity'
import { Playlist } from '../../playlist/entities/playlist.entity'
import { Singer } from '../../singer/entities/singer.entity'

export enum UserRole {
  user = "user",
  singer = "singer",
  admin = "admin",
  superAdmin = "superAdmin",
}

// Регистрация enum в GraphQL
registerEnumType(UserRole, {
  name: 'UserRole',
  description: 'Роли пользователей, доступные в системе',
});

@ObjectType()
export class User {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1, 100)
  userName: string;

  @Field(() => String)
  @IsNotEmpty()
  @IsEmail()
  @Length(1, 64)
  email: string;

  @Field(() => UserRole, { defaultValue: UserRole.user })
  @IsNotEmpty()
  @IsEnum(UserRole)
  role: UserRole;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  photoPath?: string;

  @Field()
  @IsDate()
  createdAt: Date;

  @Field()
  @IsDate()
  updatedAt: Date;

  @Field(() => [Singer], { nullable: true })
  Singer?: Singer[];

  @Field(() => [Playlist], { nullable: true })
  Playlist?: Playlist[];

  @Field(() => [Song], { nullable: true })
  Song?: Song[];

  @Field(() => [BlockedUser], { nullable: true })
  BlockedUser?: BlockedUser[];

  @Field(() => [SingerCountry], { nullable: true })
  SingerCountry?: SingerCountry[];
}