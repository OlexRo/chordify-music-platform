export const CREATE_SINGER_ARRAY = [
  {
    id: 'group',
    type: 'text',
    label: 'Группа певца',
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'nickName',
    type: 'text',
    label: 'Никнейм',
    validation: { required: 'Никнейм обязателен' },
    gridClass: 'halfWidth'
  },
  {
    id: 'birthDate',
    type: 'date',
    label: 'Дата рождения',
    labelText: 'Дата рождения',
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'deathDate',
    type: 'date',
    label: 'Дата смерти',
    labelText: 'Дата смерти',
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'careerStart',
    type: 'date',
    label: 'Начало карьеры',
    labelText: 'Начало карьеры',
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'careerEnd',
    type: 'date',
    label: 'Конец карьеры',
    labelText: 'Конец карьеры',
    validation: {},
    gridClass: 'halfWidth'
  },
  {
    id: 'biography',
    type: 'textarea',
    label: 'Биография',
    placeholder: 'Биография',
    validation: {},
    gridClass: 'fullWidth'
  },
  {
    id: 'file',
    type: 'file',
    label: 'Фото певца',
    accept: 'image/*',
    validation: { required: 'Фото обязательно' },
    gridClass: 'fullWidth'
  },
  {
    id: 'statusSinger',
    type: 'hidden',
    label: 'Статус певца',
    defaultChecked: true,
    validation: {},
    gridClass: 'fullWidth'
  }
]