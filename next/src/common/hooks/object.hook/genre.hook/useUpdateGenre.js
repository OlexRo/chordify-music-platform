'use client'

// Хранилище состояния аутентификации
import useAuthStore from '@/store/useAuthStore'
// Hooks для работы с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Утилита для работы с cookies
import Cookies from 'js-cookie'
// GraphQL мутация для обновления жанра
import { UPDATE_GENRE } from '@/graphql/graphql.mutations/genre.mutations'
// GraphQL запрос для получения текущего жанра
import { GET_GENRE_BY_ID } from '@/graphql/graphql.queries/genre.query'
// React hooks
import { useCallback, useMemo, useRef, useState } from 'react'
// Hook для работы с формами
import { useForm } from 'react-hook-form'

// Hook для обновления жанра 
export const useUpdateGenre = (genreId) => {

  // Получаем данные пользователя из хранилища
  const { user } = useAuthStore()

  // ID пользователя
  const userId = useMemo(() => user?.id, [user])

  // Запрос на получение данных текущего жанра
  const { data, loading: genreLoading, error: genreError } = useQuery(GET_GENRE_BY_ID, {
    variables: { genreId: genreId },
  })

  // Извлекаем данные жанра из ответа
  const genre = data?.genre

  // Инициализация формы с дефолтными значениями
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm({
    defaultValues: {
      titleGenre: genre?.titleGenre || '',
      descriptionGenre: genre?.descriptionGenre || '',
    }
  })

  // Hook ref для input файла
  const fileInputRef = useRef(null)

  // Отслеживаем выбранный файл
  const file = watch('file')

  // Состояние компонента
  const [state, setState] = useState({
    toast: null,
    formData: null,
    isModalOpen: false
  })

  // Мутация для обновления жанра
  const [updateGenreMutation, { loading }] = useMutation(UPDATE_GENRE)

  // Запрос для перезагрузки данных пользователя
    const { refetch: genreRefetch } = useQuery(GET_GENRE_BY_ID, {
      variables: { genreId: genreId },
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
    setState(prev => ({
      ...prev,
      formData: data,
      isModalOpen: true
    }))
  }, [userId])

  // Подтверждение обновления данных
  const handleConfirmUpdate = useCallback(async () => {
    setState(prev => ({ 
      ...prev, 
      isModalOpen: false 
    }));
    const accessToken = Cookies.get('accessToken');
    try {
      const updateData = {
        titleGenre: state.formData.titleGenre,
        descriptionGenre: state.formData.descriptionGenre,
      };
      const variables = {
        genreId,
        userId,
        updateGenreInput: updateData,
        ...(state.formData.file?.[0] && { file: state.formData.file[0] })
      };
      await updateGenreMutation({
        variables,
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadGenrePhoto',
            'Authorization': `Bearer ${accessToken}`,
          }
        }
      });
      setState(prev => ({
        ...prev,
        toast: { type: 'success', message: 'Жанр успешно обновлен!' }
      }));
      await genreRefetch();
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error(error);
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка при обновлении жанра' }
      }));
    }
  }, [state.formData, genreId, updateGenreMutation, userId, genreRefetch]);

  // Установка toast сообщения
  const setToast = useCallback((toast) => {
    setState(prev => ({ 
      ...prev, 
      toast 
    }))
  }, [])

  // Возвращаемые значения хука
  return {
    register, // Метод регистрации полей формы
    handleSubmit, // Обработчик отправки формы
    errors, // Ошибки валидации
    watch, // Отслеживание значений формы
    file, // Выбранный файл
    fileInputRef, // Реф для input файла
    onSubmit, // Обработчик подтверждения формы
    handleConfirmUpdate, // Обработчик подтверждения обновления
    setToast, // Установка toast сообщения
    state, // Состояние компонента
    setState, // Установка состояния
    genre,
    genreLoading,
    genreError,
    loading, // Флаг загрузки при обновлении
    reset,
  }
}