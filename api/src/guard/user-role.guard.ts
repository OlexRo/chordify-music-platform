// Создание Guard
import {
	CanActivate,
	ExecutionContext,
	Injectable,
	ForbiddenException
} from '@nestjs/common';
// Работа с контекстом GraphQL
import { GqlExecutionContext } from '@nestjs/graphql';
// Роли пользователей
import { UserRole } from '../modules/user/entities/user.entity';
// Константы ошибок
import { AppError } from '../common/const/error';

@Injectable()
export class RoleGuard implements CanActivate {
	private readonly requiredRoles: UserRole[];

	constructor(requiredRoles: UserRole[]) {
		this.requiredRoles = requiredRoles;
	};

	canActivate(context: ExecutionContext): boolean {
		const ctx = GqlExecutionContext.create(context);
		const { user } = ctx.getContext().req;
		if (!user || !this.requiredRoles.includes(user.role)) throw new ForbiddenException(AppError.ACCESS_DENIED_NO_RIGHT);
		return true;
	};
}
