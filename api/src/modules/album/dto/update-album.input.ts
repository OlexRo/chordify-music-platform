// Типы для использования в GraphQL-схемах
import {
  Field,
  InputType
} from '@nestjs/graphql';
// Валидация полей
import {
  IsDate, IsInt,
  IsNotEmpty,
  IsOptional, IsPositive,
  Length,
} from 'class-validator';

@InputType()
export class UpdateAlbumInput {
  @Field(() => String, { nullable: true })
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

  @Field({ nullable: true })
  @IsNotEmpty()
  @IsDate()
  releaseDate: Date;
}