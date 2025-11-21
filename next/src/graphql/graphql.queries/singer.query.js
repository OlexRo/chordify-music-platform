// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения всех исполнителей
export const GET_ALL_SINGER = gql`
	query {
		singers {
			id
			statusSinger
			group
			nickName
			biography
			photoPath
			birthDate
			deathDate
			careerStart
			careerEnd
			createdAt
			updatedAt
			User {
				id
				userName
				email
				role
			}
			SingerCountry {
        id
				singerId
				countryId
				Country {
          id
          titleCountry
          codeCountry
        }
      }
			Album {
				id
				titleAlbum
				createdAt
				releaseDate
				photoPath
				statusAlbum
				Song {
					id
					titleSong
					Genre {
						id
						titleGenre
					}
				}
			}
		}
	}
`

// Запрос для получения исполнителя по ID
export const GET_SINGER_BY_ID = gql`
  query GetSinger($singerId: Int!) {
    singer(singerId: $singerId) {
      id
      group
      nickName
      biography
      photoPath
      birthDate
      deathDate
      careerStart
      careerEnd
      createdAt
      updatedAt
      User {
        id
        userName
      }
			SingerCountry {
        id
				singerId
				countryId
				Country {
          id
          titleCountry
          codeCountry
        }
      }
      Album {
        id
        titleAlbum
        releaseDate
				photoPath
				statusAlbum
      }
      Song {
				id
        titleSong
				isSingle
				isMat
				statusSong
				photoPath
				songPath
				releaseDate
				createdAt
				updatedAt
				singerId
				albumId
				genreId
				Singer {
					id
					group
					nickName
					User {
						id
						userName
						email
						role
					}
				}
        Genre {
          id
          titleGenre
        }
      }
    }
  }
`;

export const GET_RECOMMENDED_SINGERS = gql`
	query GetRecommendedSingers($userId: Int!) {
  recommendedSingers(userId: $userId) {
    id
    group
    nickName
    photoPath
  }
}
`

// Запрос для получения избранных певцов
export const GET_ALL_LIKE_SINGER_USER = gql`
	query findUserAllSingers {
		findUserAllSingers {
			id
			flag
			Singer {
				id
				User {
					id
					userName
				}
			}
		}
	}
`

// Запрос для получения избранных певцов для пользователя
export const GET_ALL_LIKE_SINGER = gql`
	query FindAllLikeSingers($userId: Int!) {
		findAllLikeSingers(userId: $userId) {
			id
			flag
			Singer {
				id
				group
				nickName
				biography
				photoPath
				birthDate
				deathDate
				careerStart
				careerEnd
				createdAt
				updatedAt
				User {
					id
					userName
				}
				Album {
					id
					titleAlbum
					releaseDate
					photoPath
					statusAlbum
				}
				Song {
					titleSong
					Genre {
						id
						titleGenre
					}
				}
			}
		}
	}
`