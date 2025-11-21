// Импорт hooks из React
import { useCallback, useMemo, useRef, useState } from 'react'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
// GraphQL-мутации для создания певцов
import { CREATE_SINGER } from '@/graphql/graphql.mutations/singer.mutations'
// GraphQL-запрос для вывода певцов
import { GET_ALL_SINGER } from '@/graphql/graphql.queries/singer.query'
// Работа с GraphQL
import { UPDATE_USER_ROLE } from '@/graphql/graphql.mutations/user.mutation'
import { useQuery } from '@apollo/client'

// Hook для создания певца
export const useCreateSinger = () => {
  // Получаем текущего пользователя из Zustand хранилища
  const { user } = useAuthStore()

  // Получаем userId из Zustand
  const userId = useMemo(() => user?.id, [user])

  // Ref для доступа к input элементу файла
  const fileInputRef = useRef(null)
  
  // Инициализация react-hook-form
  const { 
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue // Добавляем setValue для программного установления значений
  } = useForm({
    defaultValues: {
      statusSinger: true // Устанавливаем статус певца по умолчанию true
    }
  })

  // Отслеживаем значение файлового поля
  const file = watch('file')

  // State для компонента
  const [state, setState] = useState({
    toast: null, 
    formData: null, 
    isModalOpen: false,
  })

  // Инициализация мутации GraphQL для создания певца
  const [createSinger, { loading }] = useMutation(CREATE_SINGER)
  const [updateUserRole] = useMutation(UPDATE_USER_ROLE) // Добавляем мутацию для обновления роли

  // Запрос для получения всех певцов с возможностью повторного запроса (refetch)
  const { refetch: refetchSingers } = useQuery(GET_ALL_SINGER, {
    context: { 
      headers: { 
        Authorization: `Bearer ${Cookies.get('accessToken')}` 
      } 
    }
  })

  // Функция отправки формы
  const onSubmit = useCallback((data) => {
    // Проверка авторизации пользователя
    if (!userId) {
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка: пользователь не авторизован' }
      }))
      return
    }

    // Устанавливаем значение по умолчанию для статуса певца
    data.statusSinger = data.statusSinger ?? true
    
    // Сохраняем данные формы и открываем модальное окно подтверждения
    setState(prev => ({
      ...prev,
      formData: data,
      isModalOpen: true,
    }))
  }, [userId])

  // Обработчик подтверждения создания певца
  const handleConfirmCreate = useCallback(async () => {
    // Закрываем модальное окно
    setState(prev => ({ ...prev, isModalOpen: false }))
    // Получаем access token из cookies
    const accessToken = Cookies.get('accessToken')
    try {
      // Выполняем мутацию создания певца
      await createSinger({
        variables: {
          userId,
          createSingerInput: {
            group: state.formData.group,
            nickName: state.formData.nickName,
            biography: state.formData.biography,
            birthDate: state.formData.birthDate,
            deathDate: state.formData.deathDate || null, // Исправлено
            careerStart: state.formData.careerStart,
            careerEnd: state.formData.careerEnd || null, // Исправлено
            statusSinger: state.formData.statusSinger,
            statusSinger: true,
          },
          file: state.formData.file?.[0],
        },
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadSingerPhoto', // Имя операции для GraphQL
            Authorization: `Bearer ${accessToken}`, // Токен авторизации
          },
        },
      })
      await updateUserRole({
        variables: { id: parseInt(userId), role: 'singer'},
        context: { headers: { Authorization: `Bearer ${accessToken}` }},
      })
      // Показываем уведомление об успехе
      setState(prev => ({
        ...prev,
        toast: { type: 'success', message: 'Певец создан!' }
      }))
      if (fileInputRef.current) fileInputRef.current.value = ''
      await refetchSingers()
    } catch (error) {
      // Обрабатываем ошибку и показываем сообщение в toast
      let errorMessage = 'Ошибка при создании певца';
      
      // Проверяем, является ли ошибка ApolloError и содержит ли сообщение о дубликате nickName
      if (error.message.includes('Певец с таким nickName уже существует')) {
        errorMessage = 'Певец с таким nickName уже существует';
      }
      
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: errorMessage }
      }));
    }
  }, [state.formData, userId, createSinger, refetchSingers, updateUserRole])

  // Функция для управления уведомлениями
  const setToast = useCallback((toast) => {
    setState(prev => ({ ...prev, toast }))
  }, [])

  // Возвращаем методы и состояния для использования в компоненте
  return {
    register,
    handleSubmit,
    errors,
    watch,
    file,
    fileInputRef,
    onSubmit,
    handleConfirmCreate,
    state,
    setState,
    setToast,
    loading // Флаг загрузки мутации
  }
}