// Импорт hooks из React
// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Импорт мутаций для работы с лайками и дизлайками
import { CREATE_DISLIKE_SONG, CREATE_LIKE_SONG, DELETE_DISLIKE_SONG, DELETE_LIKE_SONG } from '@/graphql/graphql.mutations/song.mutations'

// Hook для добавления лайка и дизлайка
export const useSongActions = (
  userId, // id пользователя
  song, // Данные песни
  accessToken, // Токен текущего пользователя
  refetchLikes, // Функция для обновления данных о лайках
  refetchDislikes, // Функция для обновления данных о дизлайках
) => {

  // Hook для выполнения GraphQL-мутации CREATE_LIKE_SONG
  const [createLikeSong] = useMutation(CREATE_LIKE_SONG)

  // Hook для выполнения GraphQL-мутации DELETE_LIKE_SONG
  const [deleteLikeSong] = useMutation(DELETE_LIKE_SONG)

  // Hook для выполнения GraphQL-мутации CREATE_DISLIKE_SONG
  const [createDislikeSong] = useMutation(CREATE_DISLIKE_SONG)

  // Hook для выполнения GraphQL-мутации DELETE_DISLIKE_SONG
  const [deleteDislikeSong] = useMutation(DELETE_DISLIKE_SONG)

  // Функция для переключения состояния лайка
  const toggleFavorite = async (isFavorite, setSongState) => {
    if (!userId) return
    if (isFavorite) {
      await deleteLikeSong({
        variables: {userId, songId: song.id}, 
        context: {headers: { Authorization: `Bearer ${accessToken}`}}
      })
      await refetchLikes()
      setSongState((prev) => ({...prev, isFavorite: false}))
    } else {
      await createLikeSong({
        variables: {userId, songId: song.id},
        context: {headers: {Authorization: `Bearer ${accessToken}`}},
      })
      await refetchLikes()
      setSongState((prev) => ({...prev, isFavorite: true}))
    }
  }

  // Функция для переключения состояния дизлайка
  const toggleDislike = async (isDisliked, setSongState) => {
    if (!userId) return
    if (isDisliked) {
      await deleteDislikeSong({
        variables: {userId, songId: song.id},
        context: {headers: {Authorization: `Bearer ${accessToken}`}},
      })
      await refetchDislikes()
      setSongState((prev) => ({...prev, isDisliked: false}))
    } else {
      await createDislikeSong({
        variables: {userId, songId: song.id},
        context: {headers: {Authorization: `Bearer ${accessToken}`}},
      })
      await refetchDislikes()
      setSongState((prev) => ({...prev, isDisliked: true}))
    }
  }

  return { toggleFavorite, toggleDislike }
}