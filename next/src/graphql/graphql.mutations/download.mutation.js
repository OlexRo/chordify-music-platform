// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для добавления песни в скаченное
export const CREATE_DOWNLOAD_SONG = gql`
mutation CreateDownload($createDownloadInput: CreateDownloadInput!) {
  createDownload(createDownloadInput: $createDownloadInput) {
    songId
    userId
  }
}
`
// Мутация для удаления песни из скаченного
export const DELETE_DOWNLOAD_SONG = gql`
  mutation DeleteDownload($userId: Int!, $songId: Int!) {
    deleteDownload(userId: $userId, songId: $songId) {
      songId
      userId
    }
  }
`