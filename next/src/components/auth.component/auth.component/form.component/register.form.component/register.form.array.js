import { useMemo } from 'react'

export const REGISTER_ARRAY = (
  showPasswords,
  togglePasswords
) => {
  return useMemo(() => [
    {
      id: 'userName',
      type: 'text',
      label: 'Имя пользователя',
      validation: {
        required: 'Имя пользователя обязательно',
      },
    },
    {
      id: 'email',
      type: 'email',
      label: 'Email',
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
      type: showPasswords ? 'text' : 'password',
      label: 'Пароль',
      togglePasswords,
      validation: {
        required: 'Пароль обязателен',
        minLength: {
          value: 6,
          message: 'Минимум 6 символов',
        },
      },
    },
    {
      id: 'confirmPassword',
      type: showPasswords ? 'text' : 'password',
      label: 'Подтвердите пароль',
      validation: {
        required: 'Повторите пароль',
        validate: (value, { password }) => 
          value === password || 'Пароли не совпадают',
      },
    },
  ], [showPasswords, togglePasswords]);
};