'use client'

// GraphQL-запрос для получения текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// GraphQL-мутация для удаления языка у певца
import { DELETE_LANGUAGE_SINGER } from '../../../../graphql/graphql.mutations/language.mutation'

// Hook для удаления языка у певца
export const useDeleteSingerLanguage = () => {

  // Получаем данные авторизованного пользователя из хранилища
  const { user: authUser } = useAuthStore()

  // Получаем ID пользователя
  const userId = authUser?.id

  // Мутация для удаления языка у певца
  const [deleteSingerLanguage] = useMutation(DELETE_LANGUAGE_SINGER, {
    variables: { userId: Number(userId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId, 
    refetchQueries: [{ query: GET_CURRENT_USER, variables: { userId } }], 
  })

  // Функция для обработки удаления языка
  const handleDeleteLanguage = async (singerId, languageId) => {
    console.log(singerId, languageId)
    if (!languageId) {
      console.error('Отсутствует languageId')
      return
    }
    if (!singerId) {
      console.error('Отсутствует singerId')
      return
    }
    try {
      await deleteSingerLanguage({variables: { singerId, languageId }})
    } catch (error) {
      console.error('Ошибка при удалении языка:', error)
    }
  }

  return {
    handleDeleteLanguage // Функция для удаления языка
  }
}