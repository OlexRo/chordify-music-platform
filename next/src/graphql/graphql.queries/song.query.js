// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения всех песен
export const GET_ALL_GLOBAL_LIKE_SONG = gql`
	query GetAllLikedSongsGlobal {
		findAllLikeSongsGlobal {
			id
			flag
			userId
			songId
			Song {
				id
				titleSong
				photoPath
				statusSong
			}
		}
	}
`

// Запрос для получения всех песен
export const GET_ALL_SONGS = gql`
	query GetAllSongs {
		songs {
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
				nickName
				User {
					id
					userName
					email
					role
				}
			}
			Genre {
				id
				titleGenre
			}
			Collaborators {
        id
        singerId
        singerName
        songId
      }
		}
	}
`

// Запрос для получения всех песен
export const GET_ALL_SONGS_NEW = gql`
	query GetAllSongs {
		songsNew {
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
				nickName
				User {
					id
					userName
					email
					role
				}
			}
			Genre {
				id
				titleGenre
			}
			Collaborators {
        id
        singerId
        singerName
        songId
      }
		}
	}
`

// Запрос на получение всех рекомендованных песен 
export const GET_RECOMMENDED_SONGS = gql`
	query GetRecommendedSongs($userId: Int!) {
		recommendedSongs(userId: $userId) {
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
				nickName
			}
			Genre {
				id
				titleGenre
			}
		}
  }
`

// Запрос на получение всех не понравившихся песен 
export const GET_ALL_DISLIKE_SONGS_GLOBAL  = gql`
	query findAllDislikeSongsGlobal {
		findAllDislikeSongsGlobal {
			id
			flag
			createdAt
			updatedAt
			songId
			userId
			Song {
				id
				titleSong
				statusSong
				Album {
					id
					titleAlbum
					statusAlbum
				}
				Singer {
					id
					group
					nickName
				}
				Genre {
					id
					titleGenre
				}
			}
		}
	}
`

// Запрос для получения всех песен, которые оценил пользователь
export const GET_ALL_LIKE_SONGS  = gql`
	query GetAllLikedSongs($userId: Int!) {
		findAllLikeSongs(userId: $userId) {
			id
			flag
			createdAt
			updatedAt
			songId
			userId
			Song {
				id
				titleSong
				photoPath
				statusSong
				Album {
					id
					titleAlbum
					statusAlbum
				}
				Singer {
					id
					group
					nickName
				}
				Genre {
					id
					titleGenre
				}
			}
		}
	}
`

// Запрос для получения всех дизлайков
export const GET_ALL_DISLIKE_SONGS  = gql`
	query getAllDislikeSongs($userId: Int!) {
		findAllDislikeSongs(userId: $userId) {
			id
			flag
			createdAt
			updatedAt
			songId
			userId
			Song {
				id
				titleSong
				statusSong
				Album {
					id
					titleAlbum
					statusAlbum
				}
				Singer {
					id
					group
					nickName
				}
				Genre {
					id
					titleGenre
				}
			}
		}
	}
`

// Запрос для получения песни по id
export const GET_SONG_BY_ID  = gql`
	query GetSong($songId: Int!) {
		song(songId: $songId) {
			id
			titleSong
			isSingle
			isMat
			statusSong
			photoPath
			fileExtension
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
				releaseDate
				statusAlbum
			}
			Singer {
				id
				group
				nickName
				User {
					id
					userName
					email
					role
				}
			}
			Genre {
				id
				titleGenre
			}
			Collaborators {
        id
        singerId
        singerName
        songId
      }
		}
	}
`