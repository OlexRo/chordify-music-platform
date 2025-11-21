'use client'

// Импорт hooks из React
import { useCallback, useEffect, useMemo, useState } from 'react'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// GraphQL-мутации для плейлистов
import { UPDATE_PLAYLIST } from '../../../../graphql/graphql.mutations/playlist.mutation'
// GraphQL-запрос для получения плейлиста по ID
import { GET_ID_PLAYLISTS } from '../../../../graphql/graphql.queries/playlist.query'

// Hook для обновления плейлиста
export const useUpdatePlaylist = (playlistId, refetchPlaylists) => {

  // Получаем текущего пользователя из Zustand
  const { user } = useAuthStore()

	// ID пользователя
  const userId = useMemo(() => user?.id, [user])
  
  // Запрос на получение данных плейлиста
  const { 
    data, 
    loading: playlistLoading, 
    error: playlistError 
  } = useQuery(GET_ID_PLAYLISTS, {
    variables: { playlistId: parseInt(playlistId) },
  })
  
  // Данные текущего плейлиста
  const playlist = data?.findPlaylist
  
  // Инициализация формы с дефолтными значениями из альбома
  const {
    register, // Регистрация полей формы
    handleSubmit, // Обработчик отправки формы
    formState: { errors }, // Ошибки валидации
    watch, // Отслеживание значений полей
    reset, // Сброс формы
    setValue // Установка значений полей
  } = useForm({
    defaultValues: {
      titlePlaylist: playlist?.titlePlaylist || '',
      descriptionPlaylist: playlist?.descriptionPlaylist || '',
      statusPlaylist: playlist?.statusPlaylist || 'public',
    },
  })
  
  // Состояние компонента
  const [state, setState] = useState({
    toast: null, // Уведомления
    formData: null, // Данные формы
    isModalOpen: false, // Состояние модального окна
  })
  
  // Мутация для обновления плейлиста
  const [updatePlaylistMutation, { loading }] = useMutation(UPDATE_PLAYLIST)
  
  // Обработчик отправки формы
  const onSubmit = useCallback(
    (data) => {
      if (!userId) {
        setState((prev) => ({
          ...prev,
          toast: { type: 'error', message: 'Ошибка: пользователь не авторизован' },
        }))
        return
      }
      // Открываем модальное окно и сохраняем данные формы
      setState((prev) => ({
        ...prev,
        formData: data,
        isModalOpen: true,
      }))
    }, [userId]
  )
  
  // Обработчик подтверждения обновления
  const handleConfirmUpdate = useCallback(async () => {
    // Закрываем модальное окно
    setState((prev) => ({
      ...prev,
      isModalOpen: false,
    }))
    try {
      // Подготавливаем данные для обновления
      const updateData = {
        titlePlaylist: state.formData.titlePlaylist,
        descriptionPlaylist: state.formData.descriptionPlaylist,
        statusPlaylist: state.formData.statusPlaylist,
      } 
      // Выполняем мутацию обновления
      await updatePlaylistMutation({
        variables: {
          playlistId: parseInt(playlistId), 
          updatePlaylistInput: updateData
        },
        context: {
          headers: {
            Authorization: `Bearer ${Cookies.get('accessToken')}`
          }
        }
      })  
      // Показываем уведомление об успехе
      setState((prev) => ({
        ...prev,
        toast: { type: 'success', message: 'Плейлист успешно обновлен!' },
      }))
      // Обновляем список плейлистов
      if (refetchPlaylists) await refetchPlaylists()
    } catch (error) {
      console.error(error)
      // Показываем уведомление об ошибке
      setState((prev) => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка при обновлении плейлиста' },
      }))
    }
  }, [state.formData, playlistId, updatePlaylistMutation, refetchPlaylists])
  
  // Установка уведомления
  const setToast = useCallback((toast) => {
    setState((prev) => ({...prev, toast}))
  }, [])
  
  // Эффект для сброса формы при изменении данных плейлиста
  useEffect(() => {
    if (playlist) {
      reset({
        titlePlaylist: playlist.titlePlaylist,
        descriptionPlaylist: playlist.descriptionPlaylist,
        statusPlaylist: playlist.statusPlaylist,
      })
    }
  }, [playlist, reset])
  
  // Возвращаемые значения хука
  return {
    register, // Функция для регистрации полей формы
    handleSubmit, // Обработчик отправки формы
    errors, // Ошибки валидации
    watch, // Отслеживание значений полей
    onSubmit, // Обработчик подтверждения формы
    handleConfirmUpdate, // Обработчик подтверждения обновления
    setToast, // Установка уведомления
    state, // Состояние компонента
    setState, // Установка состояния
    playlist, // Данные плейлиста
    playlistLoading, // Состояние загрузки плейлиста
    playlistError, // Ошибка загрузки плейлиста
    loading, // Состояние загрузки мутации
    reset, // Сброс формы
    setValue // Установка значений полей
  }
}