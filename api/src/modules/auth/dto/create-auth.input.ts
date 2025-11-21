// Типы для использования в GraphQL-схемах
import {
  InputType,
  Field
} from '@nestjs/graphql';
// Валидация полей
import {
  IsEmail, IsEnum,
  IsNotEmpty,
  IsOptional,
  Length
} from 'class-validator';
// Роли пользователей
import { UserRole } from '../../user/entities/user.entity';

@InputType()
export class CreateAuthInput {
  @Field(() => String, { nullable: true })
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

  @Field(() => String)
  @IsNotEmpty()
  @Length(8, 20)
  password: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @Length(1, 255)
  photoPath?: string;
}
