// Типы для использования в GraphQL-схемах
import {
  InputType,
  Field,
} from '@nestjs/graphql';
// Валидация полей
import {
  IsNotEmpty,
  IsOptional,
  Length
} from 'class-validator';

@InputType()
export class UpdateUserInput {
  @Field(() => String, { nullable: true })
  @IsNotEmpty()
  @Length(1, 100)
  userName: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  photoPath?: string;
}
