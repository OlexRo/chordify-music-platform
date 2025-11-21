import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback, useState } from 'react'
import { CREATE_USER_MESSAGE } from '../../../../graphql/graphql.mutations/user.mutation'
import { GET_ALL_MESSAGE_USER } from '../../../../graphql/graphql.queries/user.query'

export const useCreateMessage = (reset) => {
  const [state, setState] = useState({
    toast: null,
    formData: null,
    isModalOpen: false,
    isLoading: false
  })

  // В компоненте ProfileAdminPage добавьте запрос для сообщений
  const { refetch: refetchMessages } = useQuery(GET_ALL_MESSAGE_USER);

  const [createMessageMutation] = useMutation(CREATE_USER_MESSAGE)

  const createMessage = useCallback(
    async (userId, formData) => {
      const accessToken = Cookies.get('accessToken')
      setState(prev => ({...prev, isLoading: true}))
      
      try {
        await createMessageMutation({
          variables: {
            userId,
            textMassage: formData.textMassage
          },
          context: {
            headers: {
              'Authorization': `Bearer ${accessToken}`
            }
          }
        })
        
        setState(prev => ({
          ...prev,
          toast: { type: 'success', message: 'Сообщение успешно отправлено!' },
          isLoading: false
        }))
        
        await refetchMessages()
        reset()
      } catch (error) {
        console.error('Ошибка при отправке сообщения:', error)
        setState(prev => ({
          ...prev,
          toast: { 
            type: 'error', 
            message: `Ошибка при отправке сообщения: ${error.message}` 
          },
          isLoading: false
        }))
      }
    }, [createMessageMutation, refetchMessages, reset]
  )

  const onSubmit = useCallback(
    (data, userId) => {
      if (!userId) {
        setState(prev => ({
          ...prev,
          toast: {type: 'error', message: 'Ошибка: пользователь не авторизован'}
        }))
        return
      }
      setState(prev => ({
        ...prev,
        formData: data,
        isModalOpen: true
      }))
    }, []
  )

  const handleConfirmCreate = useCallback(
    async (userId) => {
      setState(prev => ({...prev, isModalOpen: false}))
      try {
        await createMessage(userId, state.formData)
      } catch (error) {
        console.error('Ошибка отправки сообщения:', error)
      }
    }, [createMessage, state.formData]
  )

  const setToast = useCallback(
    (toast) => {
      setState(prev => ({ ...prev, toast }))
    }, []
  )

  return {
    state,
    onSubmit,
    handleConfirmCreate,
    setToast,
  }
}