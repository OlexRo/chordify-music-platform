// Работа с GraphQL
import { useMutation } from '@apollo/client'
// Работа с cookie
import Cookies from 'js-cookie'
// GraphQL-мутация для добавления песни в историю
import { CREATE_HISTORY } from '@/graphql/graphql.mutations/history.mutations'
// Hook для работы с состоянием музыкального плеера
import usePlayerStore from '@/store/useMusicbarStore'

// Hook запуска песни
export const useHandlePlay = (
  song, // Данные песни
  playlist, // Плейлист, в котором находится песня
  userId, // id пользователя
  refetchHistory, // Функция для обновления данных о песнях в истории
) => {

  // Извлекаем функцию для установки текущего трека в плеер из store
  const { setCurrentTrack } = usePlayerStore()

  // Hook для выполнения GraphQL-мутации CREATE_HISTORY
  const [createHistory] = useMutation(CREATE_HISTORY, {context: {headers: {Authorization: `Bearer ${Cookies.get('accessToken')}`} }})

  return async () => {
    setCurrentTrack({ ...song }, playlist)
    if (userId) {
      try {
        await createHistory({ variables: { createHistoryInput: {userId, songId: song.id} } })
        await refetchHistory()
      } catch (error) {console.error('Ошибка при добавлении в историю:', error)}
    }
  }
}