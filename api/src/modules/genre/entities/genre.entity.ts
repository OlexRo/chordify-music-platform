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
// Сущность песня
import { Song } from '../../song/entities/song.entity'

@ObjectType()
export class Genre {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1, 100)
  titleGenre: string;

  @Field(() => String, { nullable: true })
  @IsNotEmpty()
  @Length(1)
  descriptionGenre?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  photoPath?: string;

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

  @Field(() => [Song], { nullable: true })
  Song?: Song[];
}
