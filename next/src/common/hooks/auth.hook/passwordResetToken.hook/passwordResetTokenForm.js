'use client'

// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// Hook для выполнения мутаций GraphQL
import { useMutation } from '@apollo/client'
// Мутация для сброса пароля
import { RESET_PASSWORD } from '@/graphql/graphql.mutations/auth.mutations'

// Hook для работы с формой сброса пароля
export const usePasswordResetForm = () => {
  // Мутация для сброса пароля
  const [resetPassword] = useMutation(RESET_PASSWORD)
  
  // State для управления загрузкой и отображения сообщений Toast
  const [state, setState] = useState({
    toast: null,
    isLoading: false,
  })

  // Функция обработки отправки формы сброса пароля
  const onSubmit = useCallback(async (data) => {
    // Устанавливаем состояние загрузки
    setState((prev) => ({ ...prev, isLoading: true }))
    try {
      // Выполняем мутацию для сброса пароля
      await resetPassword({ variables: data })
      
      // Если сброс пароля прошел успешно, показываем сообщение об успехе
      setState((prev) => ({ ...prev, toast: { type: 'success', message: 'Пароль успешно сброшен!' } }))
    } catch (err) {
      // В случае ошибки, показываем сообщение об ошибке
      setState((prev) => ({ ...prev, toast: { type: 'error', message: `Ошибка при сбросе пароля: ${err}` } }))
    } finally {
      // Заканчиваем состояние загрузки
      setState((prev) => ({ ...prev, isLoading: false }))
    }
  }, [resetPassword])

  return {
    onSubmit, // Функция для отправки данных формы
    isLoading: state.isLoading, // Статус загрузки
    toast: state.toast, // Сообщение Toast
    setToast: (toast) => setState((prev) => ({ ...prev, toast })) // Функция для обновления Toast-сообщения
  }
}