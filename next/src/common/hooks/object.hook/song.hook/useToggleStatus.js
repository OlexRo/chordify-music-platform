import { CREATE_STATUS_SONG, DELETE_STATUS_SONG } from '@/graphql/graphql.mutations/song.mutations'
import { GET_RECOMMENDED_SONGS } from '@/graphql/graphql.queries/song.query'
import useAuthStore from '@/store/useAuthStore'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useCallback } from 'react'

export const useToggleStatus = () => {
  const { user } = useAuthStore()
  const userId = user?.id

  const [deleteStatusSong] = useMutation(DELETE_STATUS_SONG, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const [createStatusSong] = useMutation(CREATE_STATUS_SONG, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  const { refetch: recommendedSongsRefetch } = useQuery(GET_RECOMMENDED_SONGS, {
    variables: { userId: Number(userId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId,
  })

  return useCallback(
    async (song, userId, songState = {}, refetchSongs, setSongState) => {
      if (!userId) return

      try {
        // Переключаем статус
        if (songState.statusSong) {
          await deleteStatusSong({ variables: { songId: song.id } })
        } else {
          await createStatusSong({
            variables: { songId: song.id }
          })
        }

        // Обновляем состояние и кэш
        await refetchSongs()
        await recommendedSongsRefetch()
        
        setSongState(prev => ({
          ...prev,
          statusSong: !songState.statusSong
        }))
      } catch (error) {
        console.error('Error toggling status:', error)
        throw error
      }
    }, 
    [deleteStatusSong, createStatusSong, recommendedSongsRefetch]
  )
}