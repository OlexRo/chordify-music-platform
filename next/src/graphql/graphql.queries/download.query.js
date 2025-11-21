// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

export const GET_DOWNLOAD_SONG_GlOBAL  = gql`
query {
  findAllDownloadGlobal {
    id
    flag
    createdAt
    updatedAt
    songId
    userId
    }
  }
`

// Запрос для получения всех скаченных песен
export const GET_DOWNLOAD_SONG  = gql`
  query FindAllDownload($userId: Int!) {
		findAllDownload(userId: $userId) {
			id
			flag
			createdAt
			updatedAt
			songId
			userId
			Song {
				id
				titleSong
				isSingle
				isMat
				statusSong
				photoPath
				songPath
				releaseDate
				createdAt
				updatedAt
				singerId
				albumId
				genreId
				Album {
					id
					titleAlbum
					statusAlbum
				}
				Singer {
					id
					group
				}
				Genre {
					id
					titleGenre
				}
			}
		}
	}
`