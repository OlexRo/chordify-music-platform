'use client'
// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// Hook для выполнения мутаций GraphQL
import { useMutation } from '@apollo/client'
// Мутация для получения токена на почту
import { REQUEST_PASSWORD_RESET } from '@/graphql/graphql.mutations/auth.mutations'

// Hook для получения токена на почту
export const useResetPasswordSendingTokenEmailForm = () => {

  // Мутация для получения токена на почту
  const [requestPasswordReset, { loading }] = useMutation(REQUEST_PASSWORD_RESET)

  // State для управления загрузкой и отображения сообщений Toast
  const [toast, setToast] = useState(null)

  // Функция обработки отправки формы получения токена на почту
  const onSubmit = useCallback(async (data) => {
    try {
      // Выполняем мутацию для сброса пароля
      await requestPasswordReset({ variables: { email: data.email } })

      // Если сброс токен отправился, показываем сообщение об успехе
      setToast({ type: 'success', message: 'Проверьте вашу почту для получения инструкций по сбросу пароля' })
    } 
    // В случае ошибки, показываем сообщение об ошибке
    catch { 
      setToast({ type: 'error', message: 'Ошибка при отправке токена для сброса пароля' })
    }
  }, [requestPasswordReset])

  return {
    onSubmit, // Функция для отправки данных формы
    isLoading: loading, // Статус загрузки
    toast, // Сообщение Toast
    setToast // Функция для обновления Toast-сообщения
  }
}