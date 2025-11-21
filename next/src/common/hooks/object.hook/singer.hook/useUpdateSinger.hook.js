// Импорт hooks из React
import { useCallback, useMemo, useRef, useState } from 'react'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
// Hook для работы с формами
import { useForm } from 'react-hook-form'
// GraphQL-мутации для певцов
import { UPDATE_SINGER } from '@/graphql/graphql.mutations/singer.mutations'
// GraphQL-запрос для текущего певца
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'

// Hook для обновления певца
export const useUpdateSinger = () => {
  // Текущий пользователь из Zustand
  const { user } = useAuthStore()

  // Получаем userId из Zustand
  const userId = useMemo(() => user?.id, [user])

  // Получение текущего пользователя
  const { data: currentUserData, loading: userLoading, error: userError } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

  // Получение данных текущего пользователя
  const currentUser = currentUserData?.user

  // Получение id певца текущего пользователя
  const currentSingerId = currentUser?.Singer?.[0]?.id

  // Извлекаем первоначальные данные певца
  const initialData = currentUser?.Singer?.[0] ?? {}

  // Функция для преобразования даты из БД в год
  const dbDateToYear = (dateString) => {
    if (!dateString) return '';
    // Если дата уже в формате "1400" (только год)
    if (/^\d{4}$/.test(dateString)) return dateString;
    // Если дата в формате ISO (1400-01-01)
    return dateString.split('-')[0];
  };

  // Инициализация формы с начальными значениями
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      ...initialData,
      birthDate: dbDateToYear(initialData?.birthDate),
      deathDate: dbDateToYear(initialData?.deathDate),
      careerStart: dbDateToYear(initialData?.careerStart),
      careerEnd: dbDateToYear(initialData?.careerEnd),
    },
  })

  // Hook useRef для для сброса после загрузки
  const fileInputRef = useRef(null)

  // Слежение за полем 'file' в форме
  const file = watch('file')

  // State объект
  const [state, setState] = useState({
    toast: null,
    formData: null,
    isModalOpen: false,
  })

  // GraphQL мутация для обновления певца
  const [updateSinger, { loading }] = useMutation(UPDATE_SINGER)

  // Функция для отправки формы
  const onSubmit = useCallback((data) => {
    if (!userId) {
      setState((prev) => ({
        ...prev,
        toast: {
          type: 'error',
          message: 'Ошибка: пользователь не авторизован',
        },
      }))
      return
    }
    // По умолчанию активируем статус певца, если он не установлен
    data.statusSinger = data.statusSinger ?? true
    // Сохраняем данные формы и открываем модальное окно подтверждения
    setState((prev) => ({
      ...prev,
      formData: data,
      isModalOpen: true,
    }))
  }, [userId])

  // Функция для подтверждения обновления
  const handleConfirmUpdate = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      isModalOpen: false,
    }))

    try {
      // Функция для преобразования года в полную дату ISO
      const yearToISODate = (year) => {
        if (!year || year.length !== 4) return null;
        return `${year}-01-01T00:00:00.000Z`;
      };

      // Подготовка данных для обновления
      const updateData = {
        singerName: state.formData.singerName,
        nickName: state.formData.nickName,
        biography: state.formData.biography,
        birthDate: yearToISODate(state.formData.birthDate),
        deathDate: yearToISODate(state.formData.deathDate),
        careerStart: yearToISODate(state.formData.careerStart),
        careerEnd: yearToISODate(state.formData.careerEnd),
        statusSinger: state.formData.statusSinger,
      };

      // Отправка мутации обновления певца
      await updateSinger({
        variables: {
          singerId: currentSingerId,
          updateSingerInput: updateData,
          file: state.formData.file?.[0],
        },
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadSingerPhoto',
            Authorization: `Bearer ${Cookies.get('accessToken')}`,
          },
        },
      });

      // Успешное обновление — выводим тост
      setState((prev) => ({
        ...prev,
        toast: {
          type: 'success',
          message: 'Певец обновлён!',
        },
      }));
      
      // Очищаем поле файла после успешной загрузки
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('Ошибка обновления певца:', error);
      setState((prev) => ({
        ...prev,
        toast: {
          type: 'error',
          message: 'Ошибка при обновлении певца',
        },
      }));
    }
  }, [state.formData, currentSingerId, updateSinger]);
  
  // Установка тоста вручную
  const setToast = useCallback((toast) => {
    setState((prev) => ({
      ...prev,
      toast,
    }))
  }, [])

  return {
    register,
    handleSubmit,
    errors,
    setValue,
    watch,
    file,
    fileInputRef,
    onSubmit,
    handleConfirmUpdate,
    state,
    setState,
    setToast,
    currentUser,
    userLoading,
    userError,
    loading,
  }
}