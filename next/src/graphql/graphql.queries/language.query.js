// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для всех языков
export const GET_All_LANGUAGES = gql`
  query GetAllLanguages {
    languages {
      id
      titleLanguage
    }
  }
`

// Запрос для всех языка по id
export const GET_ID_LANGUAGE = gql`
  query GetLanguageById($id: Int!) {
    language(id: $id) {
      id
      titleLanguage
    }
  }
`

// Запрос для всех языка по id
export const GET_ALL_SINGER_LANGUAGES = gql`
  query GetAllSingersLanguages {
    findAllSingersLanguages {
      id
      singerId
      languageId
      createdAt
      updatedAt
      Singer {
        id
        group
        Album {
          id
          titleAlbum
          statusAlbum
          Song {
            id
            titleSong
          }
        }
      }
      Language {
        id
        titleLanguage
      }
    }
  }
`

export const GET_ID_SINGER_LANGUAGE = gql`
  query GetSingerLanguage($singerLanguageId: Int!) {
    findOneSingerLanguage(singerLanguageId: $singerLanguageId) {
      id
      singerId
      languageId
      Singer {
        id
        statusSinger
      }
      Language {
        id
        titleLanguage
      }
    }
  }
`