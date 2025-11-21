// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения всех плейлистов
export const GET_ALL_PLAYLISTS  = gql`
	query FindAllPlaylists {
		findAllPlaylist {
			id
			titlePlaylist
			statusPlaylist
			descriptionPlaylist
			createdAt
			updatedAt
			userId
			User {
				id
				userName
				email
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
        }
			}
			PlaylistSong {
				id
				Song {
          id
          titleSong
          photoPath
					statusSong
				}
			}
		}
	}
`

// Запрос для получения всех плейлистов
export const GET_ID_PLAYLISTS  = gql`
	query GetPlaylist($playlistId: Int!) {
		findPlaylist(playlistId: $playlistId) {
			id
			titlePlaylist
			statusPlaylist
			descriptionPlaylist
			createdAt
			User {
				id
				userName
				email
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
        }
			}
			PlaylistSong {
				id
        Song {
          id
          titleSong
          photoPath
					statusSong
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
          }
				}
      }
		}
	}
`

// Запрос для получения песен по id из плейлиста
export const GET_SONG_PLAYLIST_BY_ID = gql`
	query GetPlaylistSongs($playlistId: Int!) {
		findPlaylistSongs(playlistId: $playlistId) {
			id
			songId
			playlistId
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
				statusSong
				Album {
					id
					titleAlbum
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