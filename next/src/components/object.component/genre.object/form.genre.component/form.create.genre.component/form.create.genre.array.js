export const CREATE_GENRE_ARRAY = [
  {
    id: 'titleGenre',
    type: 'text',
    label: 'Название жанра',
    validation: { required: 'Название жанра обязательно' },
    gridClass: 'fullWidth'
  },
  {
    id: 'descriptionGenre',
    type: 'textarea',
    label: 'Описание жанра',
    placeholder: 'Описание жанра',
    validation: {},
    gridClass: 'fullWidth'
  },
  {
    id: 'file',
    type: 'file',
    label: 'Изображение жанра',
    accept: 'image/*',
    validation: {},
    gridClass: 'fullWidth'
  }
]