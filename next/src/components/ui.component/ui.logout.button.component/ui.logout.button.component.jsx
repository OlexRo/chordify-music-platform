'use client'

// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Hooks и компоненты из React
import { memo } from 'react'
// Hook из next.js для навигации по сайту
import { useRouter } from 'next/navigation'
// Использование store из zustand
import useAuthStore from '@/store/useAuthStore'
// Иконки для веб-приложения
import { TbLogout2 } from "react-icons/tb"
// Компонент ButtonComponent

// Компонент для выхода из аккаунта
const LogoutButtonComponent = () => {

  // Функция для удаления данных состояния пользователя из store
  const clearUser = useAuthStore((state) => state.clearUser)

  // Инициализируем роутер для последующего перенаправления
  const router = useRouter()

  // Функция для выхода из аккаунта
  const handleLogout = async () => {
    try {
      Cookies.remove('accessToken');
      router.push('/')
      await clearUser();
    } catch (error) {
      console.error('Logout failed:', error);
      router.push('/error');
    }
  }

  return (
    <button
      type='button'
      onClick={handleLogout}
    >
      <TbLogout2 size={20} />
    </button>
  )
}

export default memo(LogoutButtonComponent)