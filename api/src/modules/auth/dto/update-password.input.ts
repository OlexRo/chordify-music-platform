// Типы для использования в GraphQL-схемах
import {
	InputType,
	Field,
	Int
} from '@nestjs/graphql';
// Валидация полей
import {
	IsNotEmpty,
	Length
} from 'class-validator';

@InputType()
export class UpdatePasswordInput {
	@Field(() => Int)
	id: number;

	@Field()
	@IsNotEmpty()
	@Length(8, 20)
	currentPassword: string;

	@Field()
	@IsNotEmpty()
	@Length(8, 20)
	newPassword: string;
}