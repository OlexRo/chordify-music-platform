// Типы для использования в GraphQL-схемах
import {
	InputType,
	Field
} from '@nestjs/graphql';
// Валидация полей
import {
	IsEmail,
	IsNotEmpty,
	Length
} from 'class-validator';

@InputType()
export class LoginUserInput {
	@Field(() => String)
	@IsNotEmpty()
	@IsEmail()
	@Length(1, 64)
	email: string;

	@Field(() => String)
	@IsNotEmpty()
	@Length(8, 20, { message: 'Пароль должен содержать от 8 до 20 символов.' })
	password: string;
}