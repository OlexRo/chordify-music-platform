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
  IsNotEmpty,
  IsOptional,
  IsPositive,
  Length
} from 'class-validator';
// Сущность певец
import { Singer } from '../../singer/entities/singer.entity'
// Сущность песня
import { Song } from '../../song/entities/song.entity';

@ObjectType()
export class Album {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1, 150)
  titleAlbum: string;

  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @IsInt()
  @IsPositive()
  statusAlbum: boolean;

  @Field(() => String, { nullable: true })
  @IsNotEmpty()
  @Length(1)
  descriptionAlbum?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  photoPath?: string;

  @Field()
  @IsNotEmpty()
  @IsDate()
  releaseDate: Date;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;

  @Field(() => Int)
  @IsInt()
  @IsPositive()
  singerId: number

  @Field(() => Singer, { nullable: true })
  Singer?: Singer;

  @Field(() => [Song], { nullable: true })
  Song?: Song[];
}
