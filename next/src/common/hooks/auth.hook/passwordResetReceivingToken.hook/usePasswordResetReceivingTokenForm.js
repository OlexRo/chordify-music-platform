'use client'

// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// Hook для выполнения мутаций GraphQL
import { useMutation } from '@apollo/client'
// Мутация для ввода токена для сброса пароля
import { REQUEST_PASSWORD_RESET } from '@/graphql/graphql.mutations/auth.mutations'

// Hook для использования токена для сброса пароля
export const usePasswordResetReceivingTokenForm = (onSuccess) => {
  // Мутация для ввода токена
  const [requestPasswordReset] = useMutation(REQUEST_PASSWORD_RESET);

  // State для управления загрузкой и отображения сообщений Toast
  const [state, setState] = useState({
    toast: null,
    isLoading: false,
  });

  // Функция обработки отправки формы токена для сброса пароля
  const onSubmit = useCallback(
    async (data) => {
      // Устанавливаем состояние загрузки
      setState((prev) => ({ ...prev, isLoading: true }))
      try {
        // Выполняем мутацию для сброса пароля
        await requestPasswordReset({ variables: { email: data.email } });

        // Если сброс токен прошел успешно, показываем сообщение об успехе
        setState((prev) => ({ ...prev, toast: { type: 'success', message: 'Токен для сброса пароля был отправлен на вашу почту!' } }));
        onSuccess();

      // В случае ошибки, показываем сообщение об ошибке
      } catch (error) { setState((prev) => ({ 
        ...prev, toast: { type: 'error', message: `Ошибка при отправке токена для сброса пароля: ${error}`} 
      }))} 

      // Заканчиваем состояние загрузки
      finally {setState((prev) => ({ ...prev, isLoading: false })) }
    },
    [requestPasswordReset, onSuccess]
  )

  return {
    onSubmit, // Функция для отправки данных формы
    isLoading: state.isLoading, // Статус загрузки
    toast: state.toast, // Сообщение Toast
    setToast: (toast) => setState((prev) => ({ ...prev, toast })) 
  }
}