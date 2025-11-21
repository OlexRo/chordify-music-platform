// Hooks и компоненты из react
import { useCallback } from 'react'
// Работа с cookie
import Cookies from 'js-cookie'
// Работа с GraphQL
import { useMutation } from '@apollo/client'
// GraphQL-мутация для удаления песни
import { DELETE_SONG } from '@/graphql/graphql.mutations/song.mutations'

// Hook для удаления песни
export const useDeleteSong = () => {
  
  // Hook для выполнения GraphQL-мутации DELETE_SONG
  const [deleteSongMutation] = useMutation(DELETE_SONG, {context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}`}}})

  // Функция для удаления песни
  return useCallback(
    async (
      songId, // id песни
      userId, // id пользователя
      refetchHistory, // Функция для обновления данных о песнях в истории
      refetchSongs, // Функция для обновления данных о песнях
      setToast, // Функция для отображения уведомлений
    ) => {
      if (!userId) return
      try {
        await deleteSongMutation({ variables: { songId } })
        setToast({ type: 'success', message: 'Песня успешно удалена!' })
        await refetchHistory()
        await refetchSongs()
      } catch (error) {
        console.error('Ошибка при удалении песни:', error)
        setToast({ type: 'error', message: 'Не удалось удалить песню' })
      }
    }, [deleteSongMutation],
  )
}
