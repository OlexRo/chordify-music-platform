'use client'

// GraphQL-запрос для получения всех языков
import { GET_All_LANGUAGES } from '@/graphql/graphql.queries/language.query'
// GraphQL-запрос для получения текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Hooks и компоненты из react
import { useState } from 'react'
// GraphQL-мутация для добавления языка к певцу
import { CREATE_LANGUAGE_SINGER } from '../../../../graphql/graphql.mutations/language.mutation'

// Hook для добавления языка к певцу
export const useAddSingerLanguage = () => {

  // Состояние для управления открытием/закрытием формы добавления языка
  const [isOpenAddLanguage, setIsOpenAddLanguage] = useState(false)

  // Состояние для выбранной языка
  const [selectedLanguage, setSelectedLanguage] = useState(null)

  // Получаем данные авторизованного пользователя из хранилища
  const { user: authUser } = useAuthStore()

  // Получаем ID пользователя
  const userId = authUser?.id 

  // Запрос для получения данных текущего пользователя
  const { data: userData } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })

  // Запрос для получения всех языков
  const { data: languagesData, refetch: refetchLanguages } = useQuery(GET_All_LANGUAGES)

  // Мутация для добавления языка к певцу
  const [createSingerLanguage] = useMutation(CREATE_LANGUAGE_SINGER, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId,
    refetchQueries: [
      { query: GET_CURRENT_USER, variables: { userId } },
      { query: GET_All_LANGUAGES },
    ],
  })

  // Извлекаем информацию о пользователе
  const user = userData?.user

  // Извлекаем информацию о певце
  const singer = user?.Singer?.[0]

  // Функция для обработки отправки формы добавления страны
  const handleSubmitLanguage = async () => {
    if (!selectedLanguage || !singer?.id) {
      console.error('Не выбран язык или отсутствует singerId')
      return
    }
    try {
      await createSingerLanguage({
        variables: {
          input: {
            singerId: singer.id, 
            languageId: Number(selectedLanguage.id)
          }
        }
      })
      setIsOpenAddLanguage(false)
      await refetchLanguages()
    } catch (error) {
      console.error('Ошибка при добавлении языка:', error)
    }
  }

  return {
    isOpenAddLanguage, // Состояние для отображения/скрытия формы
    selectedLanguage, // Выбранный язык
    languagesData, // Данные всех языков
    setIsOpenAddLanguage, // Функция для изменения состояния отображения формы
    setSelectedLanguage, // Функция для выбора языка
    handleSubmitLanguage // Функция для отправки формы
  }
}