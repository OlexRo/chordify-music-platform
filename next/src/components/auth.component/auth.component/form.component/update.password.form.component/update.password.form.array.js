export const getPasswordFields = (watch, {
  showCurrentPassword,
  showNewPassword,
  showConfirmPassword,
  toggleCurrentPassword,
  toggleNewPassword,
  toggleConfirmPassword
}) => [
  {
    id: 'currentPassword',
    type: showCurrentPassword ? 'text' : 'password',
    label: 'Текущий пароль',
    validation: { 
      required: 'Введите текущий пароль'
    },
    showPassword: showCurrentPassword,
    togglePassword: toggleCurrentPassword
  },
  {
    id: 'newPassword',
    type: showNewPassword ? 'text' : 'password',
    label: 'Новый пароль',
    validation: { 
      required: 'Введите новый пароль',
      minLength: {
        value: 6,
        message: 'Минимум 6 символов'
      }
    },
    showPassword: showNewPassword,
    togglePassword: toggleNewPassword
  },
  {
    id: 'confirmPassword',
    type: showConfirmPassword ? 'text' : 'password',
    label: 'Подтвердите новый пароль',
    validation: {
      required: 'Подтвердите пароль',
      validate: value => value === watch('newPassword') || 'Пароли не совпадают'
    },
    showPassword: showConfirmPassword,
    togglePassword: toggleConfirmPassword
  }
];