'use client'

// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// Hook для выполнения мутаций GraphQL
import { useMutation } from '@apollo/client'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// GraphQL-мутация для обновления пароля
import { UPDATE_PASSWORD_MUTATION } from '@/graphql/graphql.mutations/auth.mutations'

// Hook для обновления пароля
export const useUpdatePassword = () => {

  // Мутация для обновления пароля
  const [updatePasswordMutation] = useMutation(UPDATE_PASSWORD_MUTATION)

  // Получаем текущего пользователя из Zustand хранилища
  const { user } = useAuthStore()

  // State для компонента
  const [state, setState] = useState({
    toast: null, // Состояние для уведомлений
    formData: null, // Данные формы для подтверждения
    isModalOpen: false, // Флаг отображения модального окна
    isLoading: false, // Флаг загрузки
    showCurrentPassword: false, // Показ/скрытие текущего пароля
    showNewPassword: false, // Показ/скрытие нового пароля
    showConfirmPassword: false, // Показ/скрытие подтверждения пароля
  })

  // Функция для выполнения мутации обновления пароля
  const updatePassword = useCallback(async (formData) => {
    setState(prev => ({ ...prev, isLoading: true }))
    try {
      await updatePasswordMutation({
        variables: { 
          updatePasswordInput: {
            id: user?.id,
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword
          }
        }
      })
      setState(prev => ({ 
        ...prev, 
        toast: { type: 'success', message: 'Пароль успешно обновлен' },
        isLoading: false
      }))
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        toast: { type: 'error', message: err.message || 'Ошибка обновления пароля' },
        isLoading: false
      }))
    }
  }, [updatePasswordMutation, user])

  // Отправка формы — сохраняем данные
  const onSubmit = useCallback((data) => {
    setState(prev => ({ ...prev, formData: data, isModalOpen: true }))
  }, [])

  // Подтверждение обновления пароля через модальное окно
  const handleConfirmUpdate = useCallback(async () => {
    setState(prev => ({ ...prev, isModalOpen: false }))
    await updatePassword(state.formData)
  }, [state.formData, updatePassword])

  // Установка состояния уведомления
  const setToast = useCallback((toast) => {
    setState(prev => ({ ...prev, toast }))
  }, [])

  // Переключение отображения текущего пароля
  const toggleCurrentPassword = useCallback(() => {
    setState(prev => ({ ...prev, showCurrentPassword: !prev.showCurrentPassword }))
  }, [])

  // Переключение отображения текущего пароля
  const toggleNewPassword = useCallback(() => {
    setState(prev => ({ ...prev, showNewPassword: !prev.showNewPassword }))
  }, [])

  // Переключение отображения подтверждения пароля
  const toggleConfirmPassword = useCallback(() => {
    setState(prev => ({ ...prev, showConfirmPassword: !prev.showConfirmPassword }))
  }, [])

  return {
    state, // Общее состояние формы
    onSubmit, // Обработка отправки данных
    handleConfirmUpdate, // Подтверждение обновления пароля
    setToast, // Установка уведомлений
    toggleCurrentPassword, // Переключение отображения текущего пароля
    toggleNewPassword, // Переключение отображения нового пароля
    toggleConfirmPassword // Переключение отображения подтверждения пароля
  }
}