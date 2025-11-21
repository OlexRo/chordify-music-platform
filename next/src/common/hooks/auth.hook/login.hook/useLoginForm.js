'use client'

// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// Hook для выполнения мутаций GraphQL
import { useMutation } from '@apollo/client'
// GraphQL-мутация для авторизации пользователя
import { LOGIN } from '@/graphql/graphql.mutations/auth.mutations'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Декодировка JWT-токена
import { jwtDecode } from 'jwt-decode'

// Hook для авторизации пользователя
export const useLoginForm = () => {

  // Глобальная функция setUser обновления данных пользователя
  const setUser = useAuthStore((state) => state.setUser)
  const closeAuthModal = useAuthStore((state) => state.closeAuthModal) // Добавлено

  // Мутация для логина
  const [login] = useMutation(LOGIN)

  // State для отображения сообщения Toast и загрузки
  const [state, setState] = useState({
    toast: null,
    isLoading: false,
  })

  // Функция отправки формы, который выполняется при логине
  const onSubmit = useCallback(
    async (data) => {
      // Устанавливаем состояние загрузки
      setState((prev) => ({ ...prev, isLoading: true }));
      try {

        // Отправляем данные на сервер через GraphQL
        const response = await login({ variables: { input: data } });

        // Если получен токен, сохраняем его в cookies и обновляем состояние пользователя
        if (response.data?.login?.accessToken) {
          const { accessToken } = response.data.login;

          // Сохраняем токен в cookies
          Cookies.set('accessToken', accessToken, { expires: 1, secure: process.env.NODE_ENV === 'production', sameSite: 'strict' });

          // Декодируем JWT токен, чтобы получить данные пользователя
          const decodedUser = jwtDecode(accessToken);

          // Если данные пользователя корректные, обновляем глобальное состояние
          if (decodedUser && decodedUser.id && decodedUser.userName && decodedUser.email && decodedUser.role) setUser(decodedUser);
          else throw new Error('Ошибка токена');

          // Отображаем успешное сообщение Toast
          setState((prev) => ({ ...prev, toast: { type: 'success', message: 'Успешный вход' } }));
          closeAuthModal(); // Закрываем модальное окно после успешного входа
        }
      } 
      // Если произошла ошибка, отображаем сообщение Toast с ошибкой
      catch (error) { setState((prev) => ({ ...prev, toast: { type: 'error', message: `Ошибка авторизации: ${error}` } })) } 
      // Заканчиваем состояние загрузки
      finally { setState((prev) => ({ ...prev, isLoading: false })) }
    }, [login, setUser, closeAuthModal]
  )

  return {
    onSubmit, // Функция обработки отправки формы
    isLoading: state.isLoading,  // Статус загрузки
    toast: state.toast, // Сообщение Toast
    setToast: (toast) => setState((prev) => ({ ...prev, toast })) // Функция для установки сообщения Toast
  }
}