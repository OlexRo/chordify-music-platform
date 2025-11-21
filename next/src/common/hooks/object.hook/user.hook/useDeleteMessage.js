// hooks/useDeleteMessage.js
'use client'

import { DELETE_USER_MESSAGE } from '@/graphql/graphql.mutations/user.mutation'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback } from 'react'
import { GET_ALL_MESSAGE_USER } from '../../../../graphql/graphql.queries/user.query'

export const useDeleteMessage = () => {

  // Запрос для получения всех сообщений
  const { refetch: refetchMessages } = useQuery(GET_ALL_MESSAGE_USER, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: true
  })

  // Мутация для удаления сообщения
  const [deleteMessageMutation, { loading }] = useMutation(DELETE_USER_MESSAGE, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  // Функция для удаления сообщения
  const deleteMessage = useCallback(
    async (messageId, toastConfig) => {
      try {
        await deleteMessageMutation({
          variables: { messageId: Number(messageId) },
          update(cache) {
            cache.modify({
              fields: {
                messages(existingMessages = [], { readField }) {
                  return existingMessages.filter(
                    messageRef => messageId !== readField('id', messageRef)
            )}
              }
            })
          }
        })

        await refetchMessages()

        if (toastConfig) {
          // Здесь можно вызвать ваш toast-менеджер
          console.log(toastConfig.message) // Замените на реальный вызов toast
        }
      } catch (error) {
        console.error('Ошибка при удалении сообщения:', error)
        if (toastConfig) {
          // Здесь можно вызвать ваш toast-менеджер для ошибки
          console.error(toastConfig.message || 'Не удалось удалить сообщение')
        }
      }
    }, 
    [deleteMessageMutation, refetchMessages]
  )

  return { deleteMessage, loading }
}