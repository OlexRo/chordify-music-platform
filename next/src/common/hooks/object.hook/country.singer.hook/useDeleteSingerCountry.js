'use client'

// GraphQL-мутация для удаления страны у певца
import { DELETE_SINGER_COUNTRY } from '@/graphql/graphql.mutations/country.mutations'
// GraphQL-запрос для получения текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'

// Hook для удаления страны у певца
export const useDeleteSingerCountry = () => {
  
  // Получаем данные авторизованного пользователя из хранилища
  const { user: authUser } = useAuthStore()
  
  // Получаем ID пользователя
  const userId = authUser?.id

  // Мутация для удаления страны у певца
  const [deleteSingerCountry] = useMutation(DELETE_SINGER_COUNTRY, {
    variables: { userId: Number(userId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId, 
    refetchQueries: [{ query: GET_CURRENT_USER, variables: { userId } }], 
  })

  // Функция для обработки удаления страны
  const handleDeleteCountry = async (singerId, countryId) => {
    if (!singerId) {
      console.error('Отсутствует singerId')
      return
    }
    try {
      await deleteSingerCountry({variables: { singerId, countryId }})
    } catch (error) {
      console.error('Ошибка при удалении страны:', error)
    }
  }

  return {
    handleDeleteCountry // Функция для удаления страны
  }
}