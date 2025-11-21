// Типы для использования в GraphQL-схемах
import {
  Field,
  InputType
} from '@nestjs/graphql'
// Валидация полей
import {
  IsDate,
  IsInt,
  IsOptional,
  IsPositive,
  Length,
} from 'class-validator'

@InputType()
export class UpdateSingerInput {
  @Field(() => Boolean, { nullable: true, defaultValue: false })
  @IsInt()
  @IsPositive()
  statusSinger: boolean;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 100)
  group?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 50)
  nickName?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1)
  biography?: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  photoPath?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  birthDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  deathDate?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  careerStart?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  careerEnd?: Date;
}

