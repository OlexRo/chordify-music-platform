// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для создания нового альбома
export const CREATE_ALBUM = gql`
	mutation CreateAlbum($singerId: Int!, $createAlbumInput: CreateAlbumInput!, $file: Upload) {
		createAlbum(singerId: $singerId, createAlbumInput: $createAlbumInput, file: $file) {
			id
			titleAlbum
			releaseDate
			photoPath
			Singer {
				id
				group
			}
		}
	}
`

// Мутация для добавления 'лайка' к альбому
export const ADD_LIKE_ALBUM = gql`
	mutation CreateLikeAlbum($albumId: Int!, $userId: Int!) {
		createLikeAlbum(createLikeAlbumInput: { albumId: $albumId, userId: $userId }) {
			id
			albumId
			userId
		}
	}
`

// Мутация для удаления 'лайка' с альбома
export const DELETE_LIKE_ALBUM = gql`
	mutation deleteLikeAlbum($albumId: Int!, $userId: Int!) {
		deleteLikeAlbum(userId: $userId, albumId: $albumId) {
			id
			userId
			albumId
		}
	}
`;

// Мутация для удаления альбома
export const DELETE_ALBUM = gql`
	mutation DeleteAlbum($albumId: Int!) {
		deleteAlbum(albumId: $albumId) {
			id
			titleAlbum
			statusAlbum
			descriptionAlbum
			photoPath
			releaseDate
			createdAt
			updatedAt
			singerId
		}
	}
`;

// Мутация для обновления альбома
export const UPDATE_ALBUM = gql`
	mutation UpdateAlbum($albumId: Int!, $updateAlbumInput: UpdateAlbumInput!, $file: Upload) {
		updateAlbum(albumId: $albumId, updateAlbumInput: $updateAlbumInput, file: $file) {
			id
			titleAlbum
			descriptionAlbum
			photoPath
			releaseDate
		}
	}

`

export const CREATE_ALBUM_STATUS = gql`
  mutation CreateAlbumStatus($albumId: Int!) {
    createAlbumStatus(albumId: $albumId) {
      id
      statusAlbum
			Song {
        id
        statusSong
      }
    }
  }
`;