import { CREATE_LIKE_SONG, DELETE_DISLIKE_SONG, DELETE_LIKE_SONG } from '@/graphql/graphql.mutations/song.mutations'
import { GET_RECOMMENDED_SONGS } from '@/graphql/graphql.queries/song.query'
import useAuthStore from '@/store/useAuthStore'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback } from 'react'

export const useToggleFavorite = () => {
  const { user } = useAuthStore()
  const userId = user?.id

  const [deleteDislikeSong] = useMutation(DELETE_DISLIKE_SONG, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const [deleteLikeSong] = useMutation(DELETE_LIKE_SONG, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const [createLikeSong] = useMutation(CREATE_LIKE_SONG, {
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
        // Удаляем дизлайк, если он есть
        if (songState.isDisliked) {
          try {
            await deleteDislikeSong({ variables: { userId, songId: song.id } })
            await refetchDislikes()
          } catch (error) {
            if (!error.message.includes('не найдена в не нравится')) {
              console.error('Error removing dislike:', error)
            }
          }
        }

        // Переключаем лайк
        if (songState.isFavorite) {
          await deleteLikeSong({ variables: { userId, songId: song.id } })
        } else {
          await createLikeSong({ variables: { userId, songId: song.id } })
        }

        // Обновляем состояние и кэш
        await refetchLikes()
        await recommendedSongsRefetch()
        
        setSongState(prev => ({
          ...prev,
          isFavorite: !songState.isFavorite,
          isDisliked: false
        }))
      } catch (error) {
        console.error('Error toggling favorite:', error)
        throw error
      }
    },
    [createLikeSong, deleteLikeSong, deleteDislikeSong, recommendedSongsRefetch]
  )
}