// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения истории прослушанных песен пользователя
export const GET_HISTORY = gql`
	query GetHistory($userId: Int!) {
		findAllHistory(userId: $userId) {
			id
			createdAt
			updatedAt
			Song {
				id
				titleSong
				songPath
				photoPath
				Album {
					id
					titleAlbum
					statusAlbum
				}
				Singer {
					id
					nickName
					group
				}
				Genre {
					id
					titleGenre
				}
			}
		}
	}
`;