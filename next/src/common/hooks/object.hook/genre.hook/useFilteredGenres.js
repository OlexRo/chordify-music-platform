// Hooks и компоненты из react
import { useMemo } from 'react'

// Hook для фильтрации жанров
const useFilteredGenres = (data, searchQuery) => {
  return useMemo(() => {
    if (!data?.genres) return [] // Проверяем наличие данных в поле genres
    return data.genres.filter((genre) => {
      const query = searchQuery.toLowerCase()
      return genre.titleGenre.toLowerCase().includes(query) // Фильтруем по titleGenre
    })
  }, [searchQuery, data?.genres]) // Зависимость от data.genres
}

export default useFilteredGenres