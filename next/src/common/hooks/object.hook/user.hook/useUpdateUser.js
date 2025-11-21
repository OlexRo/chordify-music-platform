'use client'

// Хранилище состояния аутентификации
import useAuthStore from '@/store/useAuthStore'
// Hooks для работы с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Утилита для работы с cookies
import Cookies from 'js-cookie'
// React hooks
import { useCallback, useMemo, useRef, useState } from 'react'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
// GraphQL мутация для обновления пользователя
import { UPDATE_USER_MUTATION } from '../../../../graphql/graphql.mutations/user.mutation'
// GraphQL запрос для получения текущего пользователя
import { GET_CURRENT_USER } from '../../../../graphql/graphql.queries/user.query'

// Hook для обновления данных пользователя
export const useUpdateUser = () => {

  // Получаем данные пользователя из хранилища
  const { user } = useAuthStore()

  // ID пользователя
  const userId = useMemo(() => user?.id, [user])

  // Запрос на получение данных текущего пользователя
  const { data: currentUserData, loading: userLoading, error: userError } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    context: {
      headers: {
        Authorization: `Bearer ${Cookies.get('accessToken')}`,
      },
    },
  })

  // Извлекаем данные пользователя из ответа
  const currentUser = currentUserData?.user

  // Инициализация формы с дефолтными значениями
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      userName: currentUser?.userName || '',
    },
  })

  // Hook ref для input файла
  const fileInputRef = useRef(null)
  
  // Отслеживаем выбранный файл
  const file = watch('file')

  // Состояние компонента
  const [state, setState] = useState({
    toast: null,       // Сообщение для toast
    formData: null,    // Данные формы
    isModalOpen: false // Флаг открытия модального окна
  })

  // Мутация для обновления пользователя
  const [updateUser, { loading }] = useMutation(UPDATE_USER_MUTATION)

  // Запрос для перезагрузки данных пользователя
  const { refetch } = useQuery(GET_CURRENT_USER, {
    variables: { userId }
  })

  // Обработчик отправки формы
  const onSubmit = useCallback((data) => {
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
    setState((prev) => ({
      ...prev,
      formData: data,
      isModalOpen: true,
    }))
  }, [userId])

  // Подтверждение обновления данных
  const handleConfirmUpdate = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      isModalOpen: false
    }))

    // Получаем токен доступа
    const accessToken = Cookies.get('accessToken')
    try {
      // Выполняем мутацию обновления
      await updateUser({
        variables: {
          userId,
          updateUserInput: {
            userName: state.formData.userName,
          },
          file: state.formData.file?.[0],
        },
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadUserPhoto',
            'Authorization': `Bearer ${accessToken}`,
          },
        },
      })

      // Устанавливаем сообщение об успехе
      setState((prev) => ({
        ...prev,
        toast: {
          type: 'success',
          message: 'Данные пользователя обновлены!'
        }
      }))

      // Перезагружаем данные и сбрасываем input файла
      await refetch()
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (error) {
      console.error('Ошибка обновления:', error)
      setState((prev) => ({
        ...prev,
        toast: {
          type: 'error',
          message: 'Ошибка при обновлении пользователя'
        }
      }))
    }
  }, [state.formData, userId, updateUser, refetch])

  // Установка toast сообщения
  const setToast = useCallback((toast) => {
    setState((prev) => ({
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
    state, // Состояние компонента
    setState, // Установка состояния
    setToast, // Установка toast сообщения
    currentUser, // Данные текущего пользователя
    userLoading, // Флаг загрузки данных пользователя
    userError, // Ошибка загрузки данных пользователя
    loading // Флаг загрузки при обновлении
  }
}