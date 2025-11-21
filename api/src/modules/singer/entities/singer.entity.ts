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
  IsOptional,
  IsPositive,
  Length
} from 'class-validator'
// Сущность альбом
import { Album } from '../../album/entities/album.entity'
// Сущность пользователь
import { User } from '../../user/entities/user.entity'
// Сущность песня
import { SingerAward } from 'src/modules/singer-award/entities/singer-award.entity'
import { SingerCountry } from 'src/modules/singer-country/entities/singer-country.entity'
import { SingerLanguage } from 'src/modules/singer-language/entities/singer-language.entity'
import { Song } from 'src/modules/song/entities/song.entity'

@ObjectType()
export class Singer {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @IsInt()
  @IsPositive()
  statusSinger: boolean;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 100)
  group?: string;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1, 50)
  nickName: string;

  @Field(() => String, { nullable: true })
  @IsNotEmpty()
  @Length(1)
  biography?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  photoPath?: string;

  @Field()
  @IsNotEmpty()
  @IsDate()
  birthDate: Date;

  @Field({ nullable: true })
  @IsOptional() 
  @IsDate()
  deathDate?: Date;

  @Field()
  @IsNotEmpty()
  @IsDate()
  careerStart: Date;

  @Field({ nullable: true })
  @IsOptional() 
  @IsDate()
  careerEnd?: Date;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => User, { nullable: true })
  User?: User;

  @Field(() => [Album], { nullable: true })
  Album?: Album[];

  @Field(() => [Song], { nullable: true })
  Song?: Song[];

  @Field(() => [SingerCountry], { nullable: true })
  SingerCountry?: SingerCountry[];

  @Field(() => [SingerLanguage], { nullable: true })
  SingerLanguage?: SingerLanguage[];

  @Field(() => [SingerAward], { nullable: true })
  SingerAward?: SingerAward[];
}