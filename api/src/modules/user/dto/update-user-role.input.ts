// Типы для использования в GraphQL-схемах
import {
	InputType,
	Field,
	Int
} from '@nestjs/graphql';
// Валидация полей
import {
	IsEnum,
	IsInt,
	IsPositive
} from 'class-validator';
// Роли пользователей
import { UserRole } from '../entities/user.entity';

@InputType()
export class ChangeUserRoleInput {
	@Field(() => Int)
	@IsInt()
	@IsPositive()
	id: number;

	@Field(() => UserRole)
	@IsEnum(UserRole)
	role: UserRole;
}