// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для создания записи в истории прослушиваний
export const CREATE_HISTORY = gql`
	mutation CreateHistory($createHistoryInput: CreateHistoryInput!) {
		createHistory(createHistoryInput: $createHistoryInput) {
			id
			userId
			songId
			createdAt
			updatedAt
		}
	}
`;

// Мутация для удаления записи из истории прослушиваний
export const DELETE_HISTORY = gql`
	mutation DeleteHistory($userId: Int!, $songId: Int!) {
		deleteHistory(userId: $userId, songId: $songId) {
			id
		}
	}
`;