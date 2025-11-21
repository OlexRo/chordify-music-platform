// GraphQL запрос для получения всех песен
import { GET_ALL_SONGS } from '@/graphql/queries/song.query'
// Hook для выполнения GraphQL запросов
import { useQuery } from '@apollo/client'
// React hook
import { useEffect } from 'react'

// Хук для работы с песнями
const useSongs = ({ setCurrentTrack }) => {

  // Запрос на получение всех песен
  const { 
    data: songsData, // Данные о песнях
    loading, // Флаг загрузки
    error // Ошибка запроса
  } = useQuery(GET_ALL_SONGS)

  // Эффект для установки текущего трека
  useEffect(() => {
    // Выходим если данные загружаются или есть ошибка
    if (loading || error) return
    
    // Если есть данные и массив песен не пустой
    if (songsData && songsData.songs && songsData.songs.length > 0) {
      // Устанавливаем первую песню как текущую
      setCurrentTrack(songsData.songs[0], songsData.songs)
    }
  }, [loading, error, songsData, setCurrentTrack])

  // Возвращаемые значения хука
  return { 
    loading, // Флаг загрузки данных
    error    // Ошибка при загрузке
  }
}

export default useSongs