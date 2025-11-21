import { useMemo } from 'react'

export const RESET_PASSWORD_ARRAY = () => {
  return useMemo(() => [
    {
      id: 'email',
      type: 'email',
      placeholder: 'Email',
      validation: {
        required: 'Email обязателен',
        pattern: {
          value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
          message: 'Некорректный email'
        }
      }
    }
  ], []);
};