// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Мутация для создания наград
export const CREATE_AWARD = gql`
  mutation FetchMusicAwardsAndSave {
    fetchMusicAwardsAndSave
  }
`

// Мутация для создания наград
export const CREATE_SINGER_AWARD = gql`
  mutation CreateSingerAward($createSingerAwardServiceInput: CreateSingerAwardInput!) {
    createSingerAward(createSingerAwardServiceInput: $createSingerAwardServiceInput) {
      id
      singerId
      awardId
    }
  }
`

// Мутация для создания наград
export const DELETE_SINGER_AWARD = gql`
  mutation DeleteSingerAward($singerId: Int!, $awardId: Int!) {
    deleteSingerAward(singerId: $singerId, awardId: $awardId) {
      id
      singerId
      awardId
      createdAt
      updatedAt
    }
  }
`