'use client'

// Импорт hooks из React
import { useCallback } from 'react'
// Работа с cookie
import Cookies from 'js-cookie'
// Работа с GraphQL
import { useMutation, useQuery } from '@apollo/client'
// GraphQL-запрос для удаления альбома
import { DELETE_ALBUM } from '@/graphql/graphql.mutations/album.mutations'
// GraphQL-запрос для вывода всех альбомов
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
// GraphQL-запрос для вывода всех песен
import { GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
import useAuthStore from '@/store/useAuthStore'
import { GET_RECOMMENDED_ALBUMS } from '../../../../graphql/graphql.queries/album.query'

// Hook для работы с удалением альбома
export const useDeleteAlbum = () => {

  // Текущий пользователь из Zustand
  const { user } = useAuthStore()

  // Получаем userId из Zustand
  const userId = user?.id
  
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
  
  // Мутация для удаления альбома
  const [deleteAlbumMutation] = useMutation(DELETE_ALBUM, {
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}}
  })

    // Вывод песен из GET_RECOMMENDED_ALBUMS
  const {refetch: recommendedAlbumsRefetch } = useQuery(GET_RECOMMENDED_ALBUMS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })
  
  // Функция для удаления альбома
  return useCallback(
    async (albumId, setToast) => {
      try {
        await deleteAlbumMutation({variables: { albumId: Number(albumId) }})   
        await Promise.all([
          refetchAlbums(),
          refetchSongs(),
          recommendedAlbumsRefetch()
        ])
        setToast({
          type: 'success',
          message: 'Альбом успешно удалён!'
        })
      } catch (error) {
        console.error('Ошибка при удалении альбома:', error)
        setToast({
          type: 'error',
          message: error.message || 'Не удалось удалить альбом'
        })
      }
    }, [deleteAlbumMutation, refetchAlbums, refetchSongs, recommendedAlbumsRefetch]
  )
}