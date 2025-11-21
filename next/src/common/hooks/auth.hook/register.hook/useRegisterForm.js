'use client'

// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// Hook для выполнения мутаций GraphQL
import { useMutation } from '@apollo/client'
// GraphQL-мутация для регистрации пользователя
import { REGISTER } from '@/graphql/graphql.mutations/auth.mutations'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Декодировка JWT-токена
import { jwtDecode } from 'jwt-decode'

// Hook для регистрации пользователя
export const useRegisterForm = () => {

  // Глобальная функция setUser обновления данных пользователя
  const setUser = useAuthStore((state) => state.setUser)
  const closeAuthModal = useAuthStore((state) => state.closeAuthModal) 

  // Мутация для регистрации
  const [registerMutation] = useMutation(REGISTER)

  // State для отображения сообщения Toast и загрузки
  const [state, setState] = useState({
    toast: null,
    isLoading: false,
  })

  // Функция отправки формы, который выполняется при регистрации
  const onSubmit = useCallback(
    async (data) => {
      // Устанавливаем состояние загрузки
      setState((prev) => ({ ...prev, isLoading: true }));
      try {

        // Разделяем confirmPassword и данные для регистрации
        const { confirmPassword, ...registerData } = data;

        // Отправляем данные на сервер через GraphQL
        const response = await registerMutation({
          variables: { input: registerData },
        });

        // Если получен токен, сохраняем его в cookies и обновляем состояние пользователя
        if (response.data?.register?.accessToken) {
          const { accessToken } = response.data.register;
          Cookies.set('accessToken', accessToken, {
            expires: 1,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
          });

          const decodedUser = jwtDecode(accessToken);

          setUser(decodedUser);

          // Отображаем успешное сообщение Toast
          setState((prev) => ({ ...prev, toast: { type: 'success', message: 'Успешная регистрация' } }));
          closeAuthModal(); 
        }
      } 
      // Если произошла ошибка, отображаем сообщение Toast с ошибкой
      catch (error) {
        setState((prev) => ({ ...prev, toast: { type: 'error', message: `Ошибка регистрации: ${error}` } }));
      } 
      // Заканчиваем состояние загрузки
      finally { 
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [registerMutation, setUser, closeAuthModal]
  )

  return {
    onSubmit, // Функция обработки отправки формы
    isLoading: state.isLoading, // Статус загрузки
    toast: state.toast,  // Сообщение Toast
    setToast: (toast) => setState((prev) => ({ ...prev, toast })) // Функция для установки сообщения Toast
  }
}