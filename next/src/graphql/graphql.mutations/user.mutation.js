// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для обновления данных пользователя
export const UPDATE_USER_MUTATION = gql`
	mutation UpdateUser($userId: Int!, $updateUserInput: UpdateUserInput!, $file: Upload) {
		updateUser(userId: $userId, updateUserInput: $updateUserInput, file: $file) {
			id
			userName
			photoPath
		}
	}
`

// Мутация для обновления данных пользователя
export const DELETE_USER_MUTATION = gql`
	mutation DeleteUser($userId: Int!) {
		deleteUser(userId: $userId) {
			id
		}
	}
`

// Мутация для смены роли
export const UPDATE_USER_ROLE = gql`
	mutation ChangeUserRole($id: Int!, $role: UserRole!) {
		changeUserRole(changeUserRoleInput: {
			id: $id
			role: $role
		}) {
			id
			userName
			email
			role
		}
	}
`

// Мутация для блокировки пользователя
export const CREATE_BLOCK_USER = gql`
	mutation CreateBlockedUser($input: CreateBlockedUserInput!) {
		createBlockedUser(createBlockedUserInput: $input) {
			id
			userId
			createdAt
			updatedAt
			User {
				id
				email
			}
		}
	}
`

// Мутация для разблокировки пользователя
export const DELETE_BLOCK_USER = gql`
	mutation DeleteBlockedUser($id: Int!) {
		deleteBlockedUser(blockedUserId: $id) {
			id
			userId
			createdAt
			updatedAt
		}
	}
`

// Мутация для отправки сообщения
export const CREATE_USER_MESSAGE = gql`
	mutation CreateMessageByBlockedUser($userId: Int!, $textMassage: String!) {
		createMessageByBlockedUser(userId: $userId, textMassage: $textMassage) {
			id
			textMassage
			statusMassage
			userId
			blockedUserId
		}
	}
`
// Мутация для отправки сообщения
export const DELETE_USER_MESSAGE = gql`
	mutation DeleteMessage($messageId: Int!) {
		deleteMessageById(messageId: $messageId) {
			id
			textMassage
		}
	}
`