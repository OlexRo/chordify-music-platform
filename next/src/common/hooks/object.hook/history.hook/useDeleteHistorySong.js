// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Импорт React-хуков
import { useCallback } from 'react'
// Импорт GraphQL-мутаций истории
import { DELETE_HISTORY } from '../../../../graphql/graphql.mutations/history.mutations'

// Hook для удаления песни из истории
const useDeleteHistorySong = (userId, refetch) => {

  // Инициализация мутации удаления истории
  const [deleteHistory] = useMutation(DELETE_HISTORY, {
    onCompleted: () => refetch(),
  })

  return useCallback(
    async (songId) => {
      try {
        await deleteHistory({
          variables: { userId, songId },
          context: {
            headers: {
              Authorization: `Bearer ${Cookies.get('accessToken')}`,
            },
          },
        })
      } catch (err) {
        console.error('Ошибка при удалении песни из истории:', err)
      }
    }, [deleteHistory, userId]
  )
}

export default useDeleteHistorySong