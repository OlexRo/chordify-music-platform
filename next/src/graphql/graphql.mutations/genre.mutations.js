// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для создания нового жанра
export const CREATE_GENRE = gql`
  mutation CreateGenre($userId: Int!, $createGenreInput: CreateGenreInput!, $file: Upload) {
    createGenre(userId: $userId, createGenreInput: $createGenreInput, file: $file) {
      id
      titleGenre
      descriptionGenre
      photoPath
      userId
    }
  }
`

// Мутация для удаления жанра
export const DELETE_GENRE = gql`
  mutation DeleteGenre($genreId: Int!) {
    deleteGenre(genreId: $genreId) {
      id
      titleGenre
      descriptionGenre
      photoPath
      userId
    }
  }
`

// Мутация для обновления жанра
export const UPDATE_GENRE = gql`
  mutation UpdateGenre($genreId: Int!, $updateGenreInput: UpdateGenreInput!, $file: Upload) {
    updateGenre(
      genreId: $genreId,
      updateGenreInput: $updateGenreInput,
      file: $file
    ) {
      id
      titleGenre
      descriptionGenre
      photoPath
    }
  }
`