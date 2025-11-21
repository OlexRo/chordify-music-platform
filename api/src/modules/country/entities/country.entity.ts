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
  Length,
} from 'class-validator'

@ObjectType()
export class Country {
  @Field(() => Int)
  @IsInt()
  @IsPositive()
  id: number;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1, 100)
  titleCountry: string;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1)
  descriptionCountry: string;

  @Field(() => String)
  @IsNotEmpty()
  @Length(2, 2)
  codeCountry: string; 

  @Field(() => String)
  @IsOptional()
  @Length(1, 255)
  photoPath: string;

  @Field({ nullable: true })
  @IsDate()
  createdAt: Date;

  @Field({ nullable: true })
  @IsDate()
  updatedAt: Date;
}