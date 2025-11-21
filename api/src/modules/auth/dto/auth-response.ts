// Типы для использования в GraphQL-схемах
import {
	ObjectType,
	Field
} from '@nestjs/graphql';

@ObjectType()
export class AuthResponse {
	@Field()
	accessToken: string;
}