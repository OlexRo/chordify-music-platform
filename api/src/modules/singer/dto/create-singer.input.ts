// Типы для использования в GraphQL-схемах
import {
  Field,
  InputType,
} from '@nestjs/graphql'
// Валидация полей
import {
  IsDate, IsInt,
  IsNotEmpty,
  IsOptional, IsPositive,
  Length,
} from 'class-validator'

@InputType()
export class CreateSingerInput {
  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @IsInt()
  @IsPositive()
  statusSinger: boolean;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 100)
  @IsOptional()
  group?: string;

  @Field(() => String)
  @IsNotEmpty()
  @Length(1, 50)
  nickName: string;

  @Field(() => String, { nullable: true })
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
  @IsDate()
  deathDate?: Date;

  @Field()
  @IsNotEmpty()
  @IsDate()
  careerStart: Date;

  @Field({ nullable: true })
  @IsDate()
  careerEnd?: Date;
}