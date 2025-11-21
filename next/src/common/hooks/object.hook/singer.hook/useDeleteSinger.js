'use client'

import { DELETE_SINGER } from '@/graphql/graphql.mutations/singer.mutations'
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
import { GET_ALL_SINGER } from '@/graphql/graphql.queries/singer.query'
import { GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback } from 'react'

export const useDeleteSinger = () => {
  // Запрос для получения всех певцов
  const { refetch: refetchSingers } = useQuery(GET_ALL_SINGER, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: true 
  })
  
  // Запрос для получения всех альбомов
  const { refetch: refetchAlbums } = useQuery(GET_ALL_ALBUM, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: true
  })
  
  // Запрос для получения всех песен
  const { refetch: refetchSongs } = useQuery(GET_ALL_SONGS, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: true
  })
  
  // Мутация для удаления певца
  const [deleteSingerMutation] = useMutation(DELETE_SINGER, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })
  
  // Функция для удаления певца
  return useCallback(
    async (singerId, setToast) => {
      try {
        await deleteSingerMutation({variables: { singerId: Number(singerId) }})   
        await Promise.all([
          refetchSingers(),
          refetchAlbums(),
          refetchSongs()
        ])
        setToast({
          type: 'success',
          message: 'Певец успешно удалён!'
        })
      } catch (error) {
        console.error('Ошибка при удалении певца:', error)
        setToast({
          type: 'error',
          message: error.message || 'Не удалось удалить певца'
        })
      }
    }, [deleteSingerMutation, refetchSingers, refetchAlbums, refetchSongs]
  )
}