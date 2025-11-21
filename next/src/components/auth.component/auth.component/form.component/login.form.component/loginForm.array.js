import { useMemo } from 'react'

export const LOGIN_ARRAY = (showPassword, togglePassword) => {
  return useMemo(() => [
    {
      id: 'email',
      type: 'email',
      label: 'Email', // Заменили placeholder на label
      validation: {
        required: 'Email обязателен',
        pattern: {
          value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
          message: 'Некорректный email',
        },
      },
    },
    {
      id: 'password',
      type: showPassword ? 'text' : 'password',
      label: 'Пароль', // Заменили placeholder на label
      validation: {
        required: 'Пароль обязателен',
        minLength: {
          value: 6,
          message: 'Минимум 6 символов',
        },
      },
      togglePassword,
    },
  ], [showPassword, togglePassword])
}