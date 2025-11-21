export const CREATE_ALBUM_ARRAY = [
  {
    id: 'titleAlbum',
    type: 'text',
    label: 'Название альбома',
    validation: { required: 'Название альбома обязательно' },
    gridClass: 'halfWidth'
  },
  {
    id: 'releaseDate',
    type: 'date',
    label: 'Дата выпуска',
    label: 'Год выпуска (мин. 1600)',
    validation: { required: 'Дата выпуска обязательна' },
    gridClass: 'halfWidth'
  },
  {
    id: 'descriptionAlbum',
    type: 'textarea',
    label: 'Описание альбома',
    placeholder: 'Описание альбома',
    validation: {},
    gridClass: 'fullWidth'
  },
  {
    id: 'file',
    type: 'file',
    label: 'Фото альбома',
    accept: 'image/*',
    validation: { required: 'Фото обязательно' },
    gridClass: 'fullWidth'
  }
];