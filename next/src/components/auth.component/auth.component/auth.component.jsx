'use client'

// Hooks и компоненты из react
import { memo, useEffect, useMemo } from 'react'
// Hook-zustand для работы с состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Работа с cookie-файлами
import Cookies from 'js-cookie'
// Декодирование JWT-токена
import { jwtDecode } from 'jwt-decode'

// Компонент проверки авторизации при загрузке страницы
const AuthComponent = () => {

  // Функция-store для обновления состояния пользователя
  const setUser = useAuthStore((state) => state.setUser)

  // Получение токена
  const accessToken = useMemo(() => Cookies.get('accessToken'), [])

  // Hook для проверки и декодирования токена
  useEffect(() => {
    if (accessToken) {
      try {
        const decodedUser = jwtDecode(accessToken)
        setUser(decodedUser)
      } catch (error) {
        console.error('Ошибка декодирования токена:', error)
        Cookies.remove('accessToken')
      }
    }
  }, [accessToken, setUser])

  return null
}

export default memo(AuthComponent)