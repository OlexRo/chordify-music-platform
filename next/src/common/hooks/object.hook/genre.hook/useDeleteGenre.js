// Hooks и компоненты из react
import { useCallback } from 'react'
// GraphQL-мутация для удаления жанры
import { DELETE_GENRE } from '@/graphql/graphql.mutations/genre.mutations'
// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'

// Hook для удаления жанра
export const useDeleteGenre = () => {
  // Используем мутацию для удаления жанра
  const [deleteGenreMutation] = useMutation(DELETE_GENRE, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  // Функция для удаления жанра
  return useCallback(
    async (genreId, setToast, refetchGenre) => {
      try {
        await deleteGenreMutation({ variables: { genreId: parseInt(genreId, 10) } })
        setToast({ type: 'success', message: 'Жанр успешно удален!' })
        await refetchGenre()
      } catch (error) {
        console.error('Ошибка при удалении жанра:', error)
        setToast({ type: 'error', message: `Ошибка при удалении жанра: ${error.message}` })
      }
    }, [deleteGenreMutation]
  )
}