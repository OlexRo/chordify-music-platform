// Массив полей формы
export const UPDATE_USER_ARRAY = [
  {
    id: 'userName',
    type: 'text',
    label: 'Имя пользователя',
    validation: { required: 'Имя пользователя обязательно' },
    gridClass: 'fullWidth'
  },
  {
    id: 'file',
    type: 'file',
    label: 'Фото пользователя',
    accept: 'image/*',
    validation: {},
    gridClass: 'fullWidth'
  }
];