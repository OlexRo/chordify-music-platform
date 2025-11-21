'use client'

// Импорт hooks из React
import { useCallback } from 'react'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
// GraphQL-запрос для получения всех плейлистов
import { GET_ALL_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
// GraphQL-мутация для удаления плейлиста
import { DELETE_PLAYLIST } from '../../../../graphql/graphql.mutations/playlist.mutation'

// Hook для удаления плейлиста
export const useDeletePlaylist = () => {

  // Запрос для получения всех плейлистов
  const { refetch: refetchPlaylists } = useQuery(GET_ALL_PLAYLISTS, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: true 
  })

  // Мутация для удаления плейлиста
  const [deletePlaylistMutation] = useMutation(DELETE_PLAYLIST, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  // Обработчик удаления плейлиста
  return useCallback(
    async (playlistId, refetchPlaylistsCallback, setToast) => {
      try {
        // Выполняем мутацию удаления плейлиста
        await deletePlaylistMutation({
          variables: { playlistId: Number(playlistId) }
        })     
        // После удаления обновляем список плейлистов
        await refetchPlaylists()
        // Если передана дополнительная функция для обновления списка плейлистов, вызываем её
        if (refetchPlaylistsCallback) await refetchPlaylistsCallback()
        // Показываем уведомление об успешном удалении
        setToast({ type: 'success', message: 'Плейлист успешно удалён!' })
      } catch (error) {
        console.error('Ошибка при удалении плейлиста:', error)
        // Показываем уведомление об ошибке
        setToast({ type: 'error', message: error.message || 'Не удалось удалить плейлист' })
      }
    }, [deletePlaylistMutation, refetchPlaylists]
  )
}