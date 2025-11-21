export const CREATE_PLAYLIST_ARRAY = (userRole) => [
  {
    id: 'titlePlaylist',
    type: 'text',
    label: 'Название плейлиста',
    validation: { required: 'Название плейлиста обязательно' },
  },
  {
    id: 'descriptionPlaylist',
    type: 'textarea',
    label: 'Описание плейлиста',
    placeholder: 'Описание плейлиста',
    validation: {},
  },
  {
    id: 'statusPlaylist',
    type: 'dropdown',
    label: 'Статус плейлиста',
    validation: { required: 'Статус плейлиста обязателен' },
    options: [
      { id: 'public', title: 'Публичный' },
      { id: 'private', title: 'Приватный' },
      ...(userRole === 'singer' ? [{ id: 'fromSinger', title: 'От исполнителя' }] : []),
      ...(userRole === 'admin' || userRole === 'superAdmin' 
        ? [{ id: 'fromAdmin', title: 'От администратора' }] 
        : [])
    ]
  }
]