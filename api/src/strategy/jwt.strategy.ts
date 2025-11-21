// Декоратор для создания сервиса и управления зависимостями
import { Injectable } from '@nestjs/common'
// Класс для создания стратегии аутентификации
import { PassportStrategy } from '@nestjs/passport'
// Функции для работы с JWT-токенами
import {
	ExtractJwt,
	Strategy
} from 'passport-jwt'
// Для работы с переменными окружения
import { ConfigService } from '@nestjs/config'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(private configService: ConfigService) {
		super({
			// Извлекает JWT из заголовка Authorization с типом Bearer
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			// Указывает, что токены с истекшим временем будут отклонены
			ignoreExpiration: false,
			// Секретный ключ для проверки подписи токена
			secretOrKey: configService.get<string>('JWT_SECRET'),
		});
	}
	// Вызывается, когда токен прошел проверку
	async validate(payload: any) {
		return {
			id: payload.id,
			userName: payload.username,
			email: payload.email,
			role: payload.role,
			photoPath: payload.photoPath
		};
	}
}