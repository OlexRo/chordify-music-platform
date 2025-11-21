// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// GraphQL-запросы для песен
import { GET_ALL_DISLIKE_SONGS, GET_ALL_LIKE_SONGS, GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
// GraphQL-запрос для песен из истории
import { GET_HISTORY } from '@/graphql/graphql.queries/history.query'

import { GET_GENRE_BY_ID } from '@/graphql/graphql.queries/genre.query'

// Hook запросов из GraphQL
export const useSongQueries = () => {

  // Текущий пользователь из Zustand
  const { user } = useAuthStore()

  // Получаем userId из Zustand
  const userId = user?.id

  // Опции для выполнения запроса
  const queryOptions = {variables: { userId }, context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}}

  // Запрос на получение всех песен, которые пользователь лайкнул
  const {data: likeData, refetch: refetchLikes} = useQuery(GET_ALL_LIKE_SONGS, queryOptions)

  // Запрос на получение всех песен, которые пользователь дизлайкнул
  const {data: dislikeData, refetch: refetchDislikes} = useQuery(GET_ALL_DISLIKE_SONGS, queryOptions)

  // Запрос на получение истории прослушанных пользователем песен
  const {data: historyData, refetch: refetchHistory} = useQuery(GET_HISTORY, queryOptions)

  // Запрос на получение всех жанров
  const {data: genreData, refetch: refetchGenre} = useQuery(GET_GENRE_BY_ID, queryOptions)

  // Запрос на получение всех песен
  const {data: songsData, refetch: refetchSongs} = useQuery(GET_ALL_SONGS, queryOptions)

  return {
    likeData, // Данные о песнях, которые пользователь лайкнул
    refetchLikes, // Функция для повторного запроса данных о лайках
    dislikeData, // Данные о песнях, которые пользователь дизлайкнул
    refetchDislikes, // Функция для повторного запроса данных о дизлайках
    historyData, // История прослушанных песен
    refetchHistory, // Функция для обновления данных о песнях в истории
    songsData, // Данные всех песен, доступных для пользователя
    refetchSongs, // Функция для обновления данных о песнях
    genreData,
    refetchGenre
  }
}
