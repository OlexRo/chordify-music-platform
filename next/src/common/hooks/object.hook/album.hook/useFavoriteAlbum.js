'use client'

// Hooks и компоненты из react
import { useCallback, useState } from 'react'
// Hook для выполнения мутаций и запросов GraphQL
import { useMutation, useQuery } from '@apollo/client'
// GraphQL-мутации для добавления и удаления лайков альбома
import { ADD_LIKE_ALBUM, DELETE_LIKE_ALBUM } from '@/graphql/graphql.mutations/album.mutations'
// GraphQL-запрос для получения всех лайков альбома
import { GET_ALL_LIKE_ALBUM } from '@/graphql/graphql.queries/album.query'
// Zustand store для управления аутентификацией
import useAuthStore from '@/store/useAuthStore'
// Библиотека для работы с cookies
import { GET_ALL_LIKE_ALBUM_GLOBAL } from '@/graphql/graphql.queries/album.query'
import Cookies from 'js-cookie'
import { GET_RECOMMENDED_ALBUMS } from '../../../../graphql/graphql.queries/album.query'

// Hook для работы с избранными альбомами
export const useFavoriteAlbum = (albumId) => {

  // State для отображения сообщения Toast
  const [toast, setToast] = useState(null)

  // Мутация для добавления лайка альбома
  const [createLikeAlbum] = useMutation(ADD_LIKE_ALBUM)

  // Мутация для удаления лайка альбома
  const [deleteLikeAlbum] = useMutation(DELETE_LIKE_ALBUM)

  // Получаем данные пользователя из глобального состояния
  const { user } = useAuthStore()

  // Получаем accessToken из cookies
  const accessToken = Cookies.get('accessToken')

  // Получаем ID пользователя
  const userId = user?.id

  // Запрос для получения всех лайков альбома пользователя
  const { data: likeAlbum, refetch: refetchAlbums } = useQuery(GET_ALL_LIKE_ALBUM, {
    variables: { userId },
    context: { headers: { Authorization: `Bearer ${accessToken}` }},
  })

  const { refetch: likedAlbumsGlobal } = useQuery(GET_ALL_LIKE_ALBUM_GLOBAL, {
    variables: { userId },
    context: { headers: { Authorization: `Bearer ${accessToken}` }},
  })

  // Проверяем, добавлен ли альбом в избранное
  const isAlbumLiked = likeAlbum?.findAllLikeAlbums?.some(
    (favAlbum) => favAlbum.albumId === albumId
  )

  // Вывод песен из GET_RECOMMENDED_ALBUMS
  const {refetch: recommendedAlbumsRefetch } = useQuery(GET_RECOMMENDED_ALBUMS, {
    variables: {userId: Number(userId)},
    context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`}},
    skip: !userId,
  })

  // Функция для добавления или удаления альбома из избранного
  const handleAddToFavorites = useCallback(async () => {
    try {
      if (!accessToken) {
        console.log('Токен не найден!')
        return
      }
      if (isAlbumLiked) {
        await deleteLikeAlbum({
          variables: { userId, albumId },
          context: { headers: { Authorization: `Bearer ${accessToken}` } },
        })
        setToast({ type: 'success', message: 'Альбом удален из избранного!' })
      } else {
        const response = await createLikeAlbum({
          variables: { userId, albumId },
          context: { headers: { Authorization: `Bearer ${accessToken}` } },
        })
        if (response.data?.createLikeAlbum?.alreadyLiked) {
          setToast({ type: 'error', message: 'Альбом уже добавлен в избранное!' })
        } else {
          setToast({ type: 'success', message: 'Альбом добавлен в избранное!' })
        }
      }
      await refetchAlbums()
      await likedAlbumsGlobal()
      await recommendedAlbumsRefetch()
    } catch (error) { setToast({ type: 'error', message: `Произошла ошибка: ${error}` })}
  }, [createLikeAlbum, deleteLikeAlbum, albumId, userId, refetchAlbums, likedAlbumsGlobal, isAlbumLiked, accessToken, recommendedAlbumsRefetch])

  return { 
    handleAddToFavorites, // Функция обработки отправки формы
    isAlbumLiked, // Статус лайка
    toast, // Сообщение Toast
    setToast // Функция для установки сообщения Toast
  }
}