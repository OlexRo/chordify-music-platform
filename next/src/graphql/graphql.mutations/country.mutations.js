// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для добавления стран
export const CREATE_COUNTRY = gql`
  mutation FetchCountries {
    fetchCountries
  }
`

// Мутация для добавления стран
export const CREATE_SINGER_COUNTRY_BY_ID = gql`
  mutation CreateSingerCountry($input: CreateSingerCountryInput!) {
    createSingerCountry(createSingerCountryInput: $input) {
      id
      singerId
      countryId
      Singer {
        group
      }
      Country {
        titleCountry
      }
    }
  }
`

// Мутация для добавления стран
export const DELETE_SINGER_COUNTRY = gql`
  mutation DeleteSingerCountry($singerId: Int!, $countryId: Int!) {
    deleteSingerCountry(singerId: $singerId, countryId: $countryId) {
      id
      singerId
      countryId
      createdAt
      updatedAt
    }
  }
`