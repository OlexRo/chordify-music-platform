// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для создания новой песни
export const CREATE_SONG = gql`
	mutation CreateSong(
		$singerId: Int!,
		$genreId: Int!,
		$titleSong: String!,
		$isSingle: Boolean!,
		$releaseDate: DateTime!,
		$albumId: Int,
		$isMat: Boolean,
		$statusSong: Boolean,
		$collaboratorIds: [Int!],
		$file: Upload
	) {
		createSong(
			singerId: $singerId
			genreId: $genreId
			createSongInput: {
				titleSong: $titleSong
				isSingle: $isSingle
				releaseDate: $releaseDate
				isMat: $isMat
				statusSong: $statusSong
				songPath: ""
			}
			albumId: $albumId
			file: $file
			collaboratorIds: $collaboratorIds
		) {
			id
			titleSong
			isSingle
			isMat
			statusSong
			photoPath
			songPath
			releaseDate
			createdAt
			Singer {
				id
				nickName
			}
			Album {
				id
				titleAlbum
			}
			Genre {
				id
				titleGenre
			}
			Collaborators {
				id
				singerId
				singerName
			}
		}
	}
`

// Мутация для создания 'лайка' песни
export const CREATE_LIKE_SONG = gql`
	mutation CreateLikeSong($userId: Int!, $songId: Int!) {
		createLikeSong(createLikeSongInput: { userId: $userId, songId: $songId }) {
			id
			songId
			userId
			flag
		}
	}
`

// Мутация для удаления 'лайка' с песни
export const DELETE_LIKE_SONG = gql`
	mutation deleteLikeSong($userId: Int!, $songId: Int!) {
		deleteLikeSong(userId: $userId, songId: $songId) {
			id
			flag
			createdAt
			updatedAt
			songId
			userId
		}
	}
`

// Мутация для создания 'дизлайка' песни
export const CREATE_DISLIKE_SONG = gql`
	mutation addDislikeSong($createDislikeSongInput: CreateDislikeSongInput!) {
		createDislikeSong(createDislikeSongInput: $createDislikeSongInput) {
			id
			flag
			createdAt
			updatedAt
			songId
			userId
		}
	}
`

// Мутация для удаления 'дизлайка' с песни
export const DELETE_DISLIKE_SONG = gql`
	mutation removeDislikeSong($userId: Int!, $songId: Int!) {
		deleteDislikeSong(userId: $userId, songId: $songId) {
			id
			flag
			createdAt
			updatedAt
			songId
			userId
		}
	}
`

// Мутация для удаления песни
export const DELETE_SONG = gql`
	mutation DeleteSong($songId: Int!) {
		deleteSong(songId: $songId) {
			id
		}
	}
`

// Мутация для загрузки фото песни
export const UPLOAD_PHOTO_MUTATION = gql`
	mutation uploadPhotoSong($songId: Float!, $file: Upload!) {
		uploadPhotoSong(songId: $songId, file: $file)
	}
`

// Мутация для скачивания песни
export const UPLOAD_PHOTO_SONG_MUTATION = gql`
  mutation UploadPhotoSong($songId: Float!, $file: Upload!) {
    uploadPhotoSong(songId: $songId, file: $file)
  }
`

// Мутация для скачивания песни
export const DOWNLOAD_SONG = gql`
  query DownloadSong($songId: Int!) {
		downloadSong(songId: $songId)
	}
`

// Мутация для изменения статуса песни
export const CREATE_STATUS_SONG = gql`
	mutation CreateSongStatus($songId: Int!) {
		createSongStatus(songId: $songId) {
			id
			titleSong
			statusSong
			isSingle
			releaseDate
			singerId
			genreId
			albumId
		}
	}
`

// Мутация для обновления песни
export const SONG_UPDATE  = gql`
	mutation UpdateSong(
    $songId: Int!
    $singerId: Int!
    $genreId: Int!
    $titleSong: String!
    $isSingle: Boolean!
    $isMat: Boolean
    $statusSong: Boolean
    $releaseDate: DateTime!
    $albumId: Int
    $collaboratorIds: [Int!]
    $file: Upload
  ) {
    updateSong(
      songId: $songId
      singerId: $singerId
      genreId: $genreId
      updateSongInput: {
        titleSong: $titleSong
        isSingle: $isSingle
        isMat: $isMat
        statusSong: $statusSong
        releaseDate: $releaseDate
      }
      albumId: $albumId
      file: $file
      collaboratorIds: $collaboratorIds
    ) {
      id
      titleSong
      isSingle
      isMat
      statusSong
      photoPath
      songPath
      releaseDate
      createdAt
      Singer {
        id
        nickName
      }
      Album {
        id
        titleAlbum
      }
      Genre {
        id
        titleGenre
      }
      Collaborators {
        id
        singerId
        singerName
      }
    }
  }
`