// Hooks и компоненты из react
import { useMemo } from 'react'

// Массив для сброса пароля
export const PASSWORD_RESET_ARRAY = () => {
  return useMemo(() => [
    {
      id: 'resetToken',
      type: 'text',
      placeholder: 'Токен для сброса пароля',
      validation: {
        required: 'Токен обязателен',
      },
    },
    {
      id: 'newPassword',
      type: 'password',
      placeholder: 'Новый пароль',
      validation: {
        required: 'Пароль обязателен',
        minLength: {
          value: 6,
          message: 'Минимум 6 символов',
        },
      },
    },
  ], []);
};