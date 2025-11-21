'use client'

import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import useAuthStore from '@/store/useAuthStore'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useState } from 'react'
import { CREATE_SINGER_AWARD } from '../../../../graphql/graphql.mutations/award.mutation'
import { GET_ALL_AWARDS } from '../../../../graphql/graphql.queries/award.query'

// Хук для добавления наград певцу
export const useAddSingerAward = () => {
  const [isOpenAddAward, setIsOpenAddAward] = useState(false)
  const [selectedAward, setSelectedAward] = useState(null)

  // Получаем данные авторизованного пользователя из хранилища
  const { user: authUser } = useAuthStore()

  // Получаем ID пользователя
  const userId = authUser?.id 

  const { data: userData } = useQuery(GET_CURRENT_USER, {
      variables: { userId },
      skip: !userId,
    })

  // Извлекаем информацию о пользователе
  const user = userData?.user

  // Извлекаем информацию о певце
  const singer = user?.Singer?.[0]

  // Получаем все доступные награды
  const { data: awardsData } = useQuery(GET_ALL_AWARDS)

  // Мутация для добавления награды
  const [createSingerAward] = useMutation(CREATE_SINGER_AWARD, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    refetchQueries: [
      { query: GET_CURRENT_USER, variables: { userId } },
      { query: GET_ALL_AWARDS },
    ]
  })

  // Обработчик добавления награды
  const handleSubmitAward = async () => {
    if (!selectedAward || !singer?.id) {
      console.error('Не выбрана награда или отсутствует singerId')
      return
    }
    try {
      await createSingerAward({
        variables: {
          createSingerAwardServiceInput: {
            singerId: Number(singer?.id),
            awardId: Number(selectedAward.id)
          }
        }
      })
      setIsOpenAddAward(false)
    } catch (error) {
      console.error('Ошибка при добавлении награды:', error)
    }
  }

  return {
    isOpenAddAward,
    selectedAward,
    awardsData,
    setIsOpenAddAward,
    setSelectedAward,
    handleSubmitAward
  }
}
