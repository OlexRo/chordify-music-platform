// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для создания нового плейлиста
export const CREATE_PLAYLIST = gql`
	mutation CreatePlaylist($userId: Float!, $createPlaylistInput: CreatePlaylistInput!) {
		createPlaylist(userId: $userId, createPlaylistInput: $createPlaylistInput) {
			id
			titlePlaylist
			statusPlaylist
			descriptionPlaylist
			createdAt
			updatedAt
			userId
		}
	}
`

// Мутация для обновления плейлиста
export const UPDATE_PLAYLIST = gql`
	mutation UpdatePlaylist($playlistId: Int!, $updatePlaylistInput: UpdatePlaylistInput!) {
		updatePlaylist(playlistId: $playlistId, updatePlaylistInput: $updatePlaylistInput) {
			id
			titlePlaylist
			statusPlaylist
			descriptionPlaylist
			updatedAt
		}
	}
`
// Мутация для удаления плейлиста
export const DELETE_PLAYLIST = gql`
	mutation DeletePlaylist($playlistId: Int!) {
		deletePlaylist(playlistId: $playlistId) {
			id
			titlePlaylist
			statusPlaylist
			descriptionPlaylist
			userId
		}
	}
`

// Мутация для добавления песни в плейлист
export const CREATE_SONG_IN_PLAYLIST = gql`
	mutation CreatePlaylistSong($songId: Int!, $playlistId: Int!) {
		createPlaylistSong(
			createPlaylistSongInput: {
			songId: $songId
			playlistId: $playlistId
		}
	) {
			id
			songId
			playlistId
		}
	}
`

// Мутация для удаления песни из плейлиста
export const DELETE_SONG_IN_PLAYLIST = gql`
	mutation DeletePlaylistSong($songId: Int!, $playlistId: Int!) {
		deletePlaylistSong(songId: $songId, playlistId: $playlistId) {
			id
			songId
			playlistId
		}
	}
`