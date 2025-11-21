// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения текущего пользователя
export const GET_CURRENT_USER = gql`
		query GetUser($userId: Int!) {
		user(userId: $userId) {
			id
			userName
			email
			role
			photoPath
			createdAt
			updatedAt
      Playlist {
        id
        titlePlaylist
        descriptionPlaylist
        statusPlaylist
        createdAt
        updatedAt
      }
			Singer {
				id
				statusSinger
				group
				nickName
				biography
				photoPath
				birthDate
				deathDate
				careerStart
				careerEnd
				createdAt
				updatedAt
				SingerCountry {
					id
					singerId
					countryId
					Country {
						id
						titleCountry
						codeCountry
					}
				}
				SingerLanguage {
          id
          languageId
          Language {
						id
            titleLanguage
          }
        }
				SingerAward {
          id
          Award {
            id
            titleAward
          }
        }
				Album {
					id
					titleAlbum
					releaseDate
					photoPath
					statusAlbum
				}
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
					Genre {
						id
						titleGenre
					}
				}
			}
		}
	}
`
// Запрос для получения всех пользователей
export const GET_ALL_USERS = gql`
	query GetAllUsers {
		users {
			id
			userName
			email
			role
			photoPath
			createdAt
			updatedAt
			Playlist {
				id
				titlePlaylist
				descriptionPlaylist
				statusPlaylist
				createdAt
				updatedAt
			}
			BlockedUser {
				id 
				userId
			}
			Singer {
				id
				group
				nickName
				biography
				photoPath
				birthDate
				deathDate
				statusSinger
				careerStart
				careerEnd
				createdAt
				updatedAt
				SingerCountry {
					id
					singerId
					countryId
					Country {
						id
						titleCountry
						codeCountry
					}
				}
				SingerLanguage {
					id
					languageId
					Language {
						id
						titleLanguage
					}
				}
				SingerAward {
					id
					Award {
						id
						titleAward
					}
				}
				Album {
					id
					titleAlbum
					releaseDate
					photoPath
					statusAlbum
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
						Genre {
							id
							titleGenre
						}
					}
				}
			}
		}
	}
`

// Запрос для получения всех пользователей
export const GET_ALL_MESSAGE_USER = gql`
	query FindAllMessages {
		findAllMessages {
			id
			textMassage
			statusMassage
			createdAt
			updatedAt
			userId
			User {
				id
				userName
				photoPath
				role
			}
			blockedUserId
			blockedUser {
				id
			}
		}
	}
`

// Запрос для поиска пользователя среди блокированных
export const FIND_ONE_BLOCKED_USER = gql`
	query FindOneBlockedUser($userId: Int!, $blockedUserId: Int!) {
		findOneBlockedUser(userId: $userId, blockedUserId: $blockedUserId) {
			id
			userId
			createdAt
		}
	}
`

// Запрос для вывода всех заблокированных пользователей
export const FIND_ALL_BLOCKED_USER = gql`
	query FindAllBlockedUsers {
		findAllBlockedUsers {
			id
			User {
				id
				userName
				email
			}
		}
	}
`

// Запрос для вывода сообщений пользователя
export const FIND_BY_ID_BLOCKED_USER = gql`
	query GetMessagesByUserId($userId: Int!) {
		findMessagesByUserId(userId: $userId) {
			id
			textMassage
			statusMassage
			createdAt
			User {
				id
				userName
			}
			blockedUser {
				id
			}
		}
	}
`