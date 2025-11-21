// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения всех наград
export const GET_ALL_AWARDS  = gql`
  query FindAllAwards {
    findAllAwards {
      id
      titleAward
      createdAt
      updatedAt
    }
  }
`

// // Запрос для получения всех наград
// export const GET_ID_AWARD  = gql`
//   findOneAward(id: $id) {
//     id
//     titleAward
//     descriptionAward
//     photoPath
//     createdAt
//     updatedAt
//   }
// `


// Запрос для получения всех наград
export const GET_ALL_SINGER_AWARD  = gql`
  query {
    findAllSingersAwards {
      id
      createdAt
      updatedAt
      singerId
      awardId
      Singer {
        id
        group
      }
      Award {
        id
        titleAward
      }
    }
  }
`

// Запрос для получения всех наград
export const GET_ID_SINGER_AWARD  = gql`
  query GetSingerAward($singerAwardId: Int!) {
    findOneSingerAward(singerAwardId: $singerAwardId) {
      id
      singerId
      awardId
      Singer {
        id
        group
      }
      Award {
        id
        titleAward
      }
    }
  }
`