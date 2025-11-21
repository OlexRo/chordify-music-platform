// Hooks и компоненты из react
import { useMemo } from 'react'

// Массив для сброса пароля с использованием токена 
export const PASSWORD_RESET_ARRAY = () => {
  return useMemo(() => [
    {
      id: 'email',
      type: 'email',
      placeholder: 'Введите ваш email',
      validation: {
        required: 'Email обязателен',
        pattern: {
          value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
          message: 'Некорректный email',
        },
      },
    },
  ], []);
};