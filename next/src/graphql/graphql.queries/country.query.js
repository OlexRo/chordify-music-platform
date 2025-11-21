// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения всех стран
export const GET_ALL_COUNTRY  = gql`
  query GetAllCountries {
    countries {
      id
      titleCountry
      descriptionCountry
      codeCountry
      photoPath
      createdAt
      updatedAt
    }
  }
`

// Запрос для получения страны по id
export const GET_ALL_COUNTRY_BY_ID  = gql`
  query GetCountryById($id: Int!) {
      country(id: $id) {
        id
        titleCountry
        descriptionCountry
        photoPath
        createdAt
        updatedAt
    }
  }
`

// Запрос для получения страны по id
export const GET_ALL_SINGER_COUNTRY  = gql`
  query GetAllSingersCountries {
    findAllSingersCountries {
      id
      createdAt
      updatedAt
      singerId
      countryId
      Singer {
        id
        group
        photoPath
      }
      Country {
        id
        titleCountry
        descriptionCountry
        photoPath
      }
    }
  }
`

// Запрос для получения страны по id
export const GET_SINGER_COUNTRY_BY_ID  = gql`
  query GetSingerCountryById($singerCountryId: Int!) {
    findOneSingerCountry(singerCountryId: $singerCountryId) {
      id
      createdAt
      updatedAt
      singerId
      countryId
      Singer {
        id
        group
        photoPath
        Album {
          id
          titleAlbum
        }
      }
      Country {
        id
        titleCountry
      }
    }
  }
`