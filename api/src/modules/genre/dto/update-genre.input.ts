// Типы для использования в GraphQL-схемах
import {
  Field,
  InputType
} from '@nestjs/graphql'
// Валидация полей
import {
  IsNotEmpty,
  IsOptional,
  Length
} from 'class-validator'

@InputType()
export class UpdateGenreInput {
  @Field(() => String, { nullable: true })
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
}
