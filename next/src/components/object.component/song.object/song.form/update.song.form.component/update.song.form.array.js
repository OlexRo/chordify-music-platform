export const UPDATE_SONG_ARRAY = [
  {
    id: 'genreId',
    type: 'dropdown',
    label: 'Жанр',
    options: [],
    validation: { required: 'Жанр обязателен' },
    gridClass: 'halfWidth'
  },
  {
    id: 'titleSong',
    type: 'text',
    label: 'Название песни',
    validation: { required: 'Название песни обязательно' },
    gridClass: 'halfWidth'
  },
  {
    id: 'releaseDate',
    type: 'date',
    label: 'Год выпуска (минимальный год 1600)',
    validation: { required: 'Дата выпуска обязательна' },
    gridClass: 'halfWidth'
  },
  {
    type: 'checkbox-group',
    checkboxes: [
      {
        id: 'isSingle',
        label: 'Single'
      },
      {
        id: 'isMat',
        label: '18+ Материалы'
      }
    ],
    gridClass: 'halfWidth'
  },
  {
    id: 'collaboratorIds',
    type: 'multiselect',
    label: 'Соавторы',
    options: [],
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'albumId',
    type: 'dropdown',
    label: 'Альбом',
    options: [],
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'songPath',
    type: 'file',
    label: 'Аудио файл',
    accept: 'audio/*',
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'statusSong',
    type: 'radio',
    label: 'Статус песни',
    options: [
      { value: 'PUBLISHED', label: 'Опубликовано' },
      { value: 'HIDDEN', label: 'Скрыто' }
    ],
    gridClass: 'fullWidth'
  }
]