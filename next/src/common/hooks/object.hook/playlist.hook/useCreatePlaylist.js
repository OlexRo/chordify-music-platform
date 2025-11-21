// Импорт hooks из React
import { useCallback, useMemo, useState } from 'react'
// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Hook для работы с хранилищем аутентификации
import useAuthStore from '@/store/useAuthStore'
// Работа с cookie
import Cookies from 'js-cookie'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
// GraphQL-мутация для создания плейлиста
import { CREATE_PLAYLIST } from '@/graphql/graphql.mutations/playlist.mutation'
// GraphQL-запрос для вывода всех плейлистов
import { GET_ALL_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
// Работа с GraphQL
import { useQuery } from '@apollo/client'

// Hook для создания плейлиста
export const useCreatePlaylist = () => {

  // Получаем текущего пользователя из Zustand
  const { user } = useAuthStore()

  // ID пользователя
  const userId = useMemo(() => user?.id, [user])

  // Инициализация формы с использованием react-hook-form
  const {
    register, // Регистрация полей формы
    handleSubmit, // Обработчик отправки формы
    formState: { errors }, // Ошибки валидации
    setValue, // Установка значений полей
    watch // Отслеживание значений полей
  } = useForm({statusPlaylist: 'public'})

  // Обновление плейлистов в списке
  const { refetch: refetchPlaylists } = useQuery(GET_ALL_PLAYLISTS, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

  // Состояние компонента
  const [state, setState] = useState({
    toast: null, // Уведомления
    formData: null, // Данные формы
    isModalOpen: false, // Состояние модального окна
  })

  // Мутация для создания плейлиста
  const [createPlaylist, { loading }] = useMutation(CREATE_PLAYLIST, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

  // Обработчик отправки формы
  const onSubmit = useCallback((data) => {
    if (!userId) {
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка: пользователь не авторизован' }
      }))
      return
    }
    // Сохраняем данные формы и открываем модальное окно
    setState(prev => ({
      ...prev,
      formData: data,
      isModalOpen: true
    }))
  }, [userId])

  // Обработчик подтверждения создания плейлиста
  const handleConfirmCreate = useCallback(async () => {
    // Закрываем модальное окно
    setState(prev => ({ ...prev, isModalOpen: false }))
    try {
      // Подготавливаем данные для создания
      const createData = {
        userId: parseInt(userId, 10),
        titlePlaylist: state.formData.titlePlaylist,
        descriptionPlaylist: state.formData.descriptionPlaylist,
        statusPlaylist: state.formData.statusPlaylist
      }
      // Выполняем мутацию
      await createPlaylist({
        variables: {
          userId: parseFloat(userId),
          createPlaylistInput: createData
        },
        context: {
          headers: {
            Authorization: `Bearer ${Cookies.get('accessToken')}`
          }
        }
      })
      // Показываем уведомление об успехе
      setState(prev => ({
        ...prev,
        toast: { type: 'success', message: 'Плейлист создан!' }
      }))
      await refetchPlaylists()
    } catch (error) {
      console.error('Ошибка создания плейлиста:', error)
      // Показываем уведомление об ошибке
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка при создании плейлиста' }
      }))
    }
  }, [state.formData, userId, createPlaylist, refetchPlaylists])

  // Установка уведомления
  const setToast = useCallback((toast) => {
    setState(prev => ({ ...prev, toast }))
  }, [])

  // Возвращаемые значения хука
  return {
    register, // Регистрация полей формы
    handleSubmit, // Обработчик отправки формы
    errors, // Ошибки валидации
    watch, // Отслеживание значений полей
    onSubmit, // Обработчик подтверждения формы
    handleConfirmCreate, // Обработчик подтверждения создания
    state, // Состояние компонента
    setState, // Установка состояния
    setToast, // Установка уведомления
    loading, // Состояние загрузки мутации
    setValue // Установка значений полей
  }
}