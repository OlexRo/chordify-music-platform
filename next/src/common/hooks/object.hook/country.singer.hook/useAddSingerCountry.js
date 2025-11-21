'use client'

// GraphQL-мутация для добавления страны к певцу
import { CREATE_SINGER_COUNTRY_BY_ID } from '@/graphql/graphql.mutations/country.mutations'
// GraphQL-запрос для получения всех стран
import { GET_ALL_COUNTRY } from '@/graphql/graphql.queries/country.query'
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

// Hook для добавления страны к певцу
export const useAddSingerCountry = () => {

  // Состояние для управления открытием/закрытием формы добавления страны
  const [isOpenAddCountry, setIsOpenAddCountry] = useState(false)

  // Состояние для выбранной страны
  const [selectedCountry, setSelectedCountry] = useState(null)

  // Получаем данные авторизованного пользователя из хранилища
  const { user: authUser } = useAuthStore()

  // Получаем ID пользователя
  const userId = authUser?.id 

  // Запрос для получения данных текущего пользователя
  const { data: userData } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId,
  })

  // Запрос для получения всех стран
  const { data: countriesData, refetch: refetchCountry } = useQuery(GET_ALL_COUNTRY)

  // Мутация для добавления страны к певцу
  const [createSingerCountry] = useMutation(CREATE_SINGER_COUNTRY_BY_ID, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId,
    refetchQueries: [
      { query: GET_CURRENT_USER, variables: { userId } },
      { query: GET_ALL_COUNTRY },
    ],
  })

  // Извлекаем информацию о пользователе
  const user = userData?.user

  // Извлекаем информацию о певце
  const singer = user?.Singer?.[0]

  // Функция для обработки отправки формы добавления страны
  const handleSubmitCountry = async () => {
    if (!selectedCountry || !singer?.id) {
      console.error('Не выбрана страна или отсутствует singerId')
      return
    }
    try {
      await createSingerCountry({
        variables: {input: {singerId: singer.id, countryId: Number(selectedCountry.id)}} 
      })
      setIsOpenAddCountry(false) 
      await refetchCountry() 
    } catch (error) {
      console.error('Ошибка при добавлении страны:', error)
    }
  }

  return {
    isOpenAddCountry, // Состояние для отображения/скрытия формы
    selectedCountry, // Выбранная страна
    countriesData, // Данные всех стран
    setIsOpenAddCountry, // Функция для изменения состояния отображения формы
    setSelectedCountry, // Функция для выбора страны
    handleSubmitCountry // Функция для отправки формы
  }
}