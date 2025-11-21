// useCreateGenre.js
import { CREATE_GENRE } from '@/graphql/graphql.mutations/genre.mutations'
import { GET_ALL_GENRES } from '@/graphql/graphql.queries/genre.query'
import useAuthStore from '@/store/useAuthStore'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback, useState } from 'react'

export const useCreateGenre = (refetchGenres) => {
  const [state, setState] = useState({
    toast: null,
    formData: null,
    isModalOpen: false,
    isLoading: false,
  })

  const { user } = useAuthStore()
  const userId = user?.id

  const { refetch: refetchAllGenres } = useQuery(GET_ALL_GENRES, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const [createGenreMutation] = useMutation(CREATE_GENRE)

  const createGenre = useCallback(async (userId, formData) => {
    const accessToken = Cookies.get('accessToken')
    try {
      setState(prev => ({ ...prev, isLoading: true }))
      
      await createGenreMutation({
        variables: {
          userId,
          createGenreInput: {
            titleGenre: formData.titleGenre,
            descriptionGenre: formData.descriptionGenre,
          },
          file: formData.file ? formData.file[0] : null,
        },
        context: {
          headers: {
            'x-apollo-operation-name': 'uploadGenrePhoto',
            'Authorization': `Bearer ${accessToken}`,
          },
        },
      })

      setState(prev => ({
        ...prev,
        toast: { type: 'success', message: 'Жанр успешно создан!' },
        isLoading: false,
      }))
      
      await refetchAllGenres()
      if (refetchGenres) await refetchGenres()
    } catch (error) {
      console.error('Ошибка при создании жанра:', error)
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: `Ошибка при создании жанра: ${error.message}` },
        isLoading: false,
      }))
    }
  }, [createGenreMutation, refetchAllGenres, refetchGenres])

  const onSubmit = useCallback((data, userId) => {
    if (!userId) {
      setState(prev => ({
        ...prev,
        toast: { type: 'error', message: 'Ошибка: пользователь не авторизован' }
      }))
      return
    }
    setState(prev => ({ ...prev, formData: data, isModalOpen: true }))
  }, [])

  const handleConfirmCreate = useCallback(async (userId) => {
    setState(prev => ({ ...prev, isModalOpen: false }))
    try {
      await createGenre(userId, state.formData)
    } catch (error) {
      console.error('Ошибка создания жанра:', error)
    }
  }, [createGenre, state.formData])

  const setToast = useCallback((toast) => {
    setState(prev => ({ ...prev, toast }))
  }, [])

  return {
    state,
    onSubmit,
    handleConfirmCreate,
    setToast,
    setState,
  }
}