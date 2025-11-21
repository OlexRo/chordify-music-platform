// Работа с GraphQL-запросами
import { gql } from '@apollo/client'

// Запрос для получения всех жанров
export const GET_ALL_GENRES = gql`
	query GetAllGenres {
		genres {
			id
			titleGenre
			photoPath
			Song {
				id
				titleSong
				Album {
					id
					titleAlbum
					releaseDate
					photoPath
					statusAlbum
					Singer {
						id
						group
					}
				}
			}
		}
	}
`;

// Запрос для получения всех жанров
export const GET_ALL_GENRES_NEW = gql`
	query GetAllGenresNew {
		genresNew {
			id
			titleGenre
			photoPath
			Song {
				id
				titleSong
				Album {
					id
					titleAlbum
					releaseDate
					photoPath
					statusAlbum
					Singer {
						id
						group
					}
				}
			}
		}
	}
`;

// Запрос для получения жанра по id
export const GET_GENRE_BY_ID = gql`
	query GetGenre($genreId: Int!) {
  genre(genreId: $genreId) {
    id
    titleGenre
    descriptionGenre
    photoPath
    createdAt
    updatedAt
    userId
    Song {
      id
			titleSong
      Album {
        id
        titleAlbum
				statusAlbum
      }
      Singer {
          id
          group
        }
    }
  }
}
`;