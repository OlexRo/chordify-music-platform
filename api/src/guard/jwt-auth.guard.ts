// Интерфейсы и классы для создания Guard
import {
	CanActivate,
	ExecutionContext,
	Injectable,
	UnauthorizedException
} from '@nestjs/common';
// JwtService для работы с JWT
import { JwtService } from '@nestjs/jwt';
// Для преобразования ExecutionContext в GraphQL контекст
import { GqlExecutionContext } from '@nestjs/graphql';
// Глобальные переменные
import { ConfigService } from '@nestjs/config';
// Константы ошибок
import { AppError } from '../common/const/error';

@Injectable()
export class JwtAuthGuard implements CanActivate  {
	constructor(
		private jwtService: JwtService,
		private configService: ConfigService,
	) {}

	// Проверяет, может ли текущий запрос пройти через Guard
	canActivate(context: ExecutionContext): boolean {
		// Преобразуем стандартный ExecutionContext в контекст GraphQL
		const ctx = GqlExecutionContext.create(context);
		// Получаем объект запроса (req) из контекста GraphQL
		const request = ctx.getContext().req;
		// Извлекаем заголовок авторизации из запроса
		const authHeader = request.headers.authorization;
		if (!authHeader) throw new UnauthorizedException(AppError.MISSING_AUTH_HEADER);
		// Извлекаем токен из заголовка
		const token = authHeader.split(' ')[1];
		if (!token) throw new UnauthorizedException(AppError.TOKEN_NOT_PROVIDED);
		try {
			const jwtSecret = this.configService.get<string>('JWT_SECRET');
			request.user = this.jwtService.verify(token, {secret: jwtSecret});
		} catch (e) {
			throw new UnauthorizedException(AppError.INVALID_TOKEN);
		}
		// Доступ разрешён только при наличии валидного токена
		return true;
	}
}