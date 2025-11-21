// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для регистрации пользователя
export const REGISTER = gql`
	mutation Register($input: CreateAuthInput!) {
		register(createUserInput: $input) {
			accessToken
		}
	}
`;

// Мутация для входа пользователя в систему
export const LOGIN = gql`
	mutation Login($input: LoginUserInput!) {
		login(loginUserInput: $input) {
			accessToken
		}
	}
`;

// Мутация для запроса сброса пароля (отправка email)
export const REQUEST_PASSWORD_RESET = gql`
	mutation RequestPasswordReset($email: String!) {
		requestPasswordReset(email: $email)
	}
`;

// Мутация для сброса пароля по токену
export const RESET_PASSWORD = gql`
	mutation ResetPassword(
		$resetToken: String!, 
		$newPassword: String!
	) {
		resetPassword(
			resetToken: $resetToken, 
			newPassword: $newPassword
		)
	}
`;

// Мутация для обновления пароля аутентифицированного пользователя
export const UPDATE_PASSWORD_MUTATION = gql`
	mutation UpdatePassword($updatePasswordInput: UpdatePasswordInput!) {
		updatePassword(updatePasswordInput: $updatePasswordInput) {
			id
			email
		}
	}
`;

export const YANDEX_AUTH_MUTATION = gql`
	mutation YandexAuth($yandexAuthInput: YandexAuthInput!) {
		yandexAuth(yandexAuthInput: $yandexAuthInput) {
			accessToken
		}
	}
`