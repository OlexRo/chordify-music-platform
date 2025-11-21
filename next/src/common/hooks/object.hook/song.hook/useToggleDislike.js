import { CREATE_DISLIKE_SONG, DELETE_DISLIKE_SONG, DELETE_LIKE_SONG } from '@/graphql/graphql.mutations/song.mutations'
import { GET_RECOMMENDED_SONGS } from '@/graphql/graphql.queries/song.query'
import useAuthStore from '@/store/useAuthStore'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback } from 'react'

export const useToggleDislike = () => {
  const { user } = useAuthStore()
  const userId = user?.id

  const [deleteLikeSong] = useMutation(DELETE_LIKE_SONG, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const [deleteDislikeSong] = useMutation(DELETE_DISLIKE_SONG, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const [createDislikeSong] = useMutation(CREATE_DISLIKE_SONG, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const { refetch: recommendedSongsRefetch } = useQuery(GET_RECOMMENDED_SONGS, {
    variables: { userId: Number(userId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId,
  })

  return useCallback(
    async (song, userId, songState = {}, refetchLikes, refetchDislikes, setSongState) => {
      if (!userId) return

      try {
        // Удаляем лайк, если он есть
        if (songState.isFavorite) {
          await deleteLikeSong({ variables: { userId, songId: song.id } })
          await refetchLikes()
        }

        // Переключаем дизлайк
        if (songState.isDisliked) {
          try {
            await deleteDislikeSong({ variables: { userId, songId: song.id } })
          } catch (error) {
            if (!error.message.includes('не найдена в не нравится')) {
              console.error('Error removing dislike:', error)
            }
          }
        } else {
          try {
            await createDislikeSong({
              variables: { createDislikeSongInput: { userId, songId: song.id } }
            })
          } catch (error) {
            if (!error.message.includes('уже добавлена в не нравится')) {
              console.error('Error adding dislike:', error)
            }
          }
        }

        // Обновляем состояние и кэш
        await refetchDislikes()
        await recommendedSongsRefetch()
        
        setSongState(prev => ({
          ...prev,
          isDisliked: !songState.isDisliked,
          isFavorite: false
        }))
      } catch (error) {
        console.error('Error toggling dislike:', error)
        throw error
      }
    }, 
    [deleteLikeSong, deleteDislikeSong, createDislikeSong, recommendedSongsRefetch]
  )
}