'use client'

// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Импорт мутаций GraphQL для работы с альбомами
import { UPDATE_ALBUM } from '@/graphql/graphql.mutations/album.mutations'
// Импорт запросов GraphQL для работы с альбомами
import { GET_ALBUM_BY_ID } from '@/graphql/graphql.queries/album.query'
// Hooks и компоненты из react
import { useCallback, useMemo, useRef, useState } from 'react'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
import { GET_RECOMMENDED_ALBUMS } from '../../../../graphql/graphql.queries/album.query'

// Hook для обновления альбома
export const useUpdateAlbum = (albumId, refetchAlbums) => {

  // Получаем текущего пользователя из Zustand
  const { user } = useAuthStore()

	// ID пользователя
  const userId = useMemo(() => user?.id, [user])
  
  // Запрос для получения данных альбома по id
  const { data, loading: albumLoading, error: albumError } = useQuery(GET_ALBUM_BY_ID, {
    variables: { albumId: parseInt(albumId) },
  })

  // Вывод песен из GET_RECOMMENDED_ALBUMS
  const {refetch: recommendedAlbumsRefetch } = useQuery(GET_RECOMMENDED_ALBUMS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })
  
  // Получаем данные альбома из ответа
  const album = data?.album
  
  // Инициализация формы с дефолтными значениями из альбома
  const {
		register, // Регистрация полей формы
    handleSubmit, // Обработчик отправки формы
    formState: { errors }, // Ошибки валидации
    watch, // Отслеживание значений полей
    reset, // Сброс формы
  } = useForm({
    defaultValues: {
      titleAlbum: album?.titleAlbum || '',
      releaseDate: album?.releaseDate || '',
      descriptionAlbum: album?.descriptionAlbum || '',
    },
  })
  
  // Реф для доступа к input типа file
  const fileInputRef = useRef(null)

	// Подписка на изменения файла
  const file = watch('file')
  
  // Состояние компонента
  const [state, setState] = useState({
    toast: null, // Уведомления
    formData: null, // Данные формы
    isModalOpen: false, // Состояние модального окна
  })
  
  // Мутация для обновления альбома
  const [updateAlbumMutation, { loading }] = useMutation(UPDATE_ALBUM)
  
  // Обработчик отправки формы
  const onSubmit = useCallback(
    (data) => {
      if (!userId) {
        setState(prev => ({
          ...prev,
          toast: { 
						type: 'error', 
						message: 'Ошибка: пользователь не авторизован' 
					},
        }))
        return
      }
      setState(prev => ({
        ...prev,
        formData: data,
        isModalOpen: true,
      }))
    }, [userId]
  )
  
  // Обработчик подтверждения обновления альбома
  const handleConfirmUpdate = useCallback(async () => {
    setState(prev => ({
      ...prev,
      isModalOpen: false,
    }))
    const accessToken = Cookies.get('accessToken')
    try {
      const updateData = {
        titleAlbum: state.formData.titleAlbum,
        releaseDate: state.formData.releaseDate,
        descriptionAlbum: state.formData.descriptionAlbum,
      }
      const variables = {
        albumId: parseInt(albumId),
        userId,
        updateAlbumInput: updateData,
        ...(state.formData.file?.[0] && { file: state.formData.file[0] }),
      }
      await updateAlbumMutation({
        variables,
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadAlbumPhoto',
            'Authorization': `Bearer ${accessToken}`,
          },
        },
      })
      setState(prev => ({
        ...prev,
        toast: { type: 'success', message: 'Альбом успешно обновлен!' },
      }))
      if (refetchAlbums) await refetchAlbums()
      if (recommendedAlbumsRefetch) await recommendedAlbumsRefetch() 
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (error) {
      console.error(error)
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка при обновлении альбома' },
      }))
    }
  }, [state.formData, albumId, updateAlbumMutation, recommendedAlbumsRefetch, userId, refetchAlbums])
  
  // Функция для установки toast-уведомления
  const setToast = useCallback((toast) => {
    setState(prev => ({...prev, toast}))
  }, [])
  
  // Возвращаем состояние и методы для работы с hook
  return {
    register, // Методы регистрации полей формы
    handleSubmit, // Обработчик отправки формы
    errors, // Ошибки валидации формы
    watch, // Отслеживание значений формы
    file, // Выбранный файл
    fileInputRef, // Ref для input файла
    onSubmit, // Функция обработки отправки формы
    handleConfirmUpdate, // Функция подтверждения обновления
    setToast, // Функция установки toast-уведомления
    state, // Текущее состояние
    setState, // Функция обновления состояния
    album, // Данные альбома
    albumLoading, // Состояние загрузки данных альбома
    albumError, // Ошибка при загрузке данных альбома
    loading, // Состояние загрузки при мутации
    reset, // Функция сброса формы
  }
}