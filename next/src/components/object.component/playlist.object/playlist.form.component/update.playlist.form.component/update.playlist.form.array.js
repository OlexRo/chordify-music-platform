export const UPDATE_PLAYLIST_ARRAY = [
  {
    id: 'titlePlaylist',
    type: 'text',
    label: 'Название плейлиста',
    validation: { required: 'Название плейлиста обязательно' },
    gridClass: 'halfWidth',
  },
  {
    id: 'statusPlaylist',
    type: 'dropdown',
    label: 'Статус плейлиста',
    validation: { required: 'Статус плейлиста обязателен' },
    options: [
      { id: 'public', title: 'Публичный' },
      { id: 'private', title: 'Приватный' }
    ],
    gridClass: 'halfWidth',
  },
  {
    id: 'descriptionPlaylist',
    type: 'textarea',
    label: 'Описание плейлиста',
    placeholder: 'Описание плейлиста',
    validation: {},
    gridClass: 'fullWidth',
  },
]