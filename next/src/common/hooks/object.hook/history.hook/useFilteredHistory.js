// Импорт hooks из React
import { useMemo } from 'react'
// Импорт dayjs для работы с датами
import dayjs from 'dayjs'
// Импорт русской локали 
import 'dayjs/locale/ru'

// Устанавливаем русскую локаль
dayjs.locale('ru')

// Hook для фильтрации и группировки истории по дате
const useFilteredHistory = (data, searchQuery) => {
  return useMemo(() => {
    if (!data?.findAllHistory) return []
    return data.findAllHistory
      .filter(({ Song }) => {
        const query = searchQuery.toLowerCase()
        return (
          Song.titleSong.toLowerCase().includes(query) ||
          Song.Album?.titleAlbum?.toLowerCase().includes(query) ||
          Song.Singer?.singerName?.toLowerCase().includes(query) ||
          Song.Genre?.titleGenre?.toLowerCase().includes(query)
        )
      })
      .reduce((acc, history) => {
        const formattedDate = dayjs(history.updatedAt).format('D MMMM YYYY')
        if (!acc[formattedDate]) acc[formattedDate] = []
        acc[formattedDate].push(history)
        return acc
      }, {})
  }, [searchQuery, data?.findAllHistory])
}

export default useFilteredHistory