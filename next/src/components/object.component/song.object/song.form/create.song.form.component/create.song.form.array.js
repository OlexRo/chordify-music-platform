// Массив полей формы создания песни
export const CREATE_SONG_ARRAY = [
  {
    id: 'genreId',
    type: 'dropdown',
    label: 'Жанр',
    options: [], // будет заполняться динамически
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
    options: [], // will be populated dynamically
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
    validation: { required: 'Аудио файл обязателен' },
    gridClass: 'halfWidth'
  }
]