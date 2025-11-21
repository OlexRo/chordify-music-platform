// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для создания нового плейлиста
export const CREATE_LANGUAGE = gql`
  mutation FetchAndSaveLanguages {
    fetchLanguagesAndSave
  }
`

// 
export const CREATE_LANGUAGE_SINGER = gql`
  mutation CreateSingerLanguage($input: CreateSingerLanguageInput!) {
    createSingerLanguage(createSingerLanguageInput: $input) {
      id
      singerId
      languageId
      Singer {
        id
      }
      Language {
        id
      }
    }
  }
`

// 
export const DELETE_LANGUAGE_SINGER = gql`
mutation DeleteSingerLanguage($singerId: Int!, $languageId: Int!) {
  deleteSingerLanguage(singerId: $singerId, languageId: $languageId) {
    id
    singerId
    languageId
  }
}
`