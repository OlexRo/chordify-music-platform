// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения всех альбомов
export const GET_ALL_ALBUM  = gql`
	query GetAllAlbums {
		albums {
			id
			titleAlbum
			releaseDate
			photoPath
			statusAlbum
			releaseDate
			Singer {
				id
				group
				nickName
				User {
					id
				}
			}
			Song {
				id
				titleSong
				Singer {
					id
					group
					nickName
					User {
						id
					}
				}
				Genre {
					id
					titleGenre
				}
			}
		}
	}
`

// Запрос для получения всех понравившихся альбомов пользователя
export const GET_ALL_LIKE_ALBUM = gql`
	query FindAllLikeAlbums($userId: Int!) {
		findAllLikeAlbums(userId: $userId) {
			id
			albumId
			userId
			Album {
				titleAlbum
				photoPath
				statusAlbum
				Singer {
					group
					nickName
					User {
						id
					}
				}
				Song {
					titleSong
					Singer {
						id
						group
						nickName
						User {
							id
						}
					}
					Genre {
						titleGenre
					}
				}
			}
		}
	}
`
// Запрос для получения всех понравившихся альбомов пользователя
export const GET_RECOMMENDED_ALBUMS = gql`
	query GetRecommendedAlbums($userId: Int!) {
		recommendedAlbums(userId: $userId) {
			id
			titleAlbum
			releaseDate
			photoPath
			statusAlbum
			Singer {
				id
				group
				nickName
			}
			Song {
				id
				titleSong
				Singer {
					id
					group
					nickName
					User {
						id
					}
				}
				Genre {
					id
					titleGenre
				}
			}
		}
	}
`

export const GET_ALL_LIKE_ALBUM_GLOBAL = gql`
	query findAllLikeAlbumsGlobal {
		findAllLikeAlbumsGlobal {
			id
			albumId
			userId
			Album {
				titleAlbum
				photoPath
				statusAlbum
				Singer {
					group
					nickName
					User {
						id
					}
				}
				Song {
					titleSong
					Singer {
						id
						group
						nickName
						User {
							id
						}
					}
					Genre {
						titleGenre
					}
				}
			}
		}
	}
`

// Запрос для получения альбома по id
export const GET_ALBUM_BY_ID = gql`
	query GetAlbum($albumId: Int!) {
		album(albumId: $albumId) {
			id
			titleAlbum
			statusAlbum
			descriptionAlbum
			photoPath
			releaseDate
			createdAt
			updatedAt
			singerId
			statusAlbum
			Singer {
				id
				group
				nickName
				biography
				photoPath
				birthDate
				deathDate
				careerStart
				careerEnd
				User {
						id
				}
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
				Singer {
					id
					group
					nickName
					User {
						id
					}
				}
			}
		}
	}
`