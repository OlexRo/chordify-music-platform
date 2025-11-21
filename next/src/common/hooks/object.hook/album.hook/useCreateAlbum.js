// GraphQL-мутация для создания альбомов
import { CREATE_ALBUM } from '@/graphql/graphql.mutations/album.mutations'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// GraphQL-запрос для вывода всех альбомов
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
import useAuthStore from '@/store/useAuthStore'
import { GET_RECOMMENDED_ALBUMS } from '../../../../graphql/graphql.queries/album.query'

// Hook для создания нового альбома
export const useCreateAlbum = () => {
  
  // Состояние компонента
  const [state, setState] = useState({
    toast: null,
    formData: null,
    isModalOpen: false,
  })

  // Текущий пользователь из Zustand
  const { user } = useAuthStore()

  // Получаем userId из Zustand
  const userId = user?.id

  const {data: currentUserData} = useQuery(GET_CURRENT_USER, {
    variables: {userId},
    context: {headers: { Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })
  const currentUser = currentUserData?.user
  const currentSingerId = currentUser?.Singer?.[0]?.id

  // Запрос для получения всех альбомов
  const { refetch: refetchAlbums } = useQuery(GET_ALL_ALBUM, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

  // Вывод песен из GET_RECOMMENDED_ALBUMS
  const {refetch: recommendedAlbumsRefetch } = useQuery(GET_RECOMMENDED_ALBUMS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Мутация для создания альбома
  const [createAlbumMutation] = useMutation(CREATE_ALBUM)

  // Функция создания альбома
  const createAlbum = useCallback(
    async (userId, formData) => {
      const accessToken = Cookies.get('accessToken')
      try {
        await createAlbumMutation({
          variables: {
            singerId: currentSingerId,
            createAlbumInput: {
              titleAlbum: formData.titleAlbum,
              descriptionAlbum: formData.descriptionAlbum,
              releaseDate: formData.releaseDate,
            },
            file: formData.file ? formData.file[0] : null,
          },
          context: {
            headers: {
              'x-apollo-operation-name': 'uploadAlbumPhoto',
              'Authorization': `Bearer ${accessToken}`,
            },
          },
        })
        setState((prev) => ({ ...prev, toast: { type: 'success', message: 'Альбом успешно создан!' }}))
        await refetchAlbums()
        await recommendedAlbumsRefetch()
      } catch (error) {
        console.error('Ошибка при создании альбома:', error)
        setState((prev) => ({ 
          ...prev, 
          toast: { 
            type: 'error', 
            message: `Ошибка при создании альбома: ${error.message}` 
          } 
        }))
      }
    }, [createAlbumMutation, refetchAlbums, currentSingerId, recommendedAlbumsRefetch]
  )

  // Обработчик отправки формы
  const onSubmit = useCallback(
    (data, userId) => {
      if (!userId) {
        setState((prev) => ({ 
          ...prev, 
          toast: { 
            type: 'error', 
            message: 'Ошибка: пользователь не авторизован' 
          } 
        }))
        return
      }
      setState((prev) => ({ ...prev, formData: data, isModalOpen: true }))
    }, []
  )

  // Обработчик подтверждения создания альбома
  const handleConfirmCreate = useCallback(
    async (userId) => {
      setState((prev) => ({ ...prev, isModalOpen: false }))
      try {
        await createAlbum(userId, state.formData)
      } catch (error) {
        console.error('Ошибка создания альбома:', error)
      }
    }, [createAlbum, state.formData]
  )

  // Функция для установки toast-уведомления
  const setToast = useCallback(
    (toast) => { 
      setState((prev) => ({ ...prev, toast })) 
    }, []
  )

  // Возвращаем состояние и методы для работы с hook
  return {
    state, // Текущее состояние
    onSubmit, // Функция обработки отправки формы
    handleConfirmCreate, // Функция подтверждения создания
    setToast, // Функция установки toast-уведомления
    setState
  }
}