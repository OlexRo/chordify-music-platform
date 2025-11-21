'use client'

// GraphQL-запрос для получения всех оцененных альбомов
import { GET_ALL_LIKE_ALBUM_GLOBAL } from '@/graphql/graphql.queries/album.query'
// GraphQL-запрос для получения всех скаченных песен
import { GET_DOWNLOAD_SONG_GlOBAL } from '@/graphql/graphql.queries/download.query'
// GraphQL-запрос для получения всех оцененных и дизлайкнутых песен
import { GET_ALL_DISLIKE_SONGS_GLOBAL, GET_ALL_GLOBAL_LIKE_SONG, GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
// GraphQL-запрос для получения текущего пользователя
import { GET_CURRENT_USER } from '@/graphql/graphql.queries/user.query'
// Zustand-хранилище для работы с авторизацией
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Импорт функций для работы с датами
import { format, isDate, parseISO, subDays } from 'date-fns'
// Импорт локали для русского языка
import { ru } from 'date-fns/locale'

// Hook для отображения визуальной статистики
export const useWeeklyStats = () => {

  // Получение текущего пользователя из хранилища
  const { user: authUser } = useAuthStore()

  // Получение ID пользователя
  const userId = authUser?.id

  // Запрос данных текущего пользователя
  const { data: userData } = useQuery(GET_CURRENT_USER, {
    variables: { userId },
    skip: !userId
  })

  // Запрос данных о лайках песен
  const { data: likesData } = useQuery(GET_ALL_GLOBAL_LIKE_SONG)

  // Запрос данных о дизлайках песен
  const { data: dislikesData } = useQuery(GET_ALL_DISLIKE_SONGS_GLOBAL)

  // Запрос данных о скачиваниях песен
  const { data: downloadsData } = useQuery(GET_DOWNLOAD_SONG_GlOBAL)
  
  // Запрос данных о лайках альбомов
  const { data: albumsData } = useQuery(GET_ALL_LIKE_ALBUM_GLOBAL)

  // Запрос данных о всех песнях
  const { data: songsData } = useQuery(GET_ALL_SONGS)

  // Функция для безопасного парсинга даты
  const safeParseDate = (dateString) => {
    try {
      if (!dateString) return new Date()
      const date = parseISO(dateString)
      return isDate(date) ? date : new Date()
    } catch {
      return new Date()
    }
  }

  // Функция для получения данных за неделю
  const getWeeklyData = (items, filterFn) => {
    const days = 7
    const result = Array.from({ length: days }, (_, i) => {
      const date = subDays(new Date(), days - 1 - i)
      const dateKey = format(date, 'yyyy-MM-dd')
      return {
        date: format(date, 'EEE', { locale: ru }),
        fullDate: dateKey,
        count: items.filter(item => {
          try {
            const itemDate = format(safeParseDate(item.createdAt), 'yyyy-MM-dd')
            return itemDate === dateKey && filterFn(item)
          } catch {
            return false
          }
        }).length
      }
    })
    return result
  }

  // Получение песен пользователя
  const userSongs = userData?.user?.Singer?.[0]?.Song || []

  // Получение ID песен пользователя
  const userSongIds = userSongs.map(song => song.id)

  // Получение альбомов пользователя
  const userAlbums = userData?.user?.Singer?.[0]?.Album || []

  // Получение ID альбомов пользователя
  const userAlbumIds = userAlbums.map(album => album.id)

  // Получение недельной статистики лайков
  const likesWeekly = getWeeklyData(likesData?.findAllLikeSongsGlobal || [], like => 
    like.flag && userSongIds.includes(like.songId)
  )
  
  // Получение недельной статистики дизлайков
  const dislikesWeekly = getWeeklyData(dislikesData?.findAllDislikeSongsGlobal || [], dislike => 
    dislike.flag && userSongIds.includes(dislike.songId)
  )
  
  // Получение недельной статистики скачиваний
  const downloadsWeekly = getWeeklyData(downloadsData?.findAllDownloadGlobal || [], download => 
    download.flag && userSongIds.includes(download.songId)
  )
  
  // Получение недельной статистики лайков альбомов
  const albumsWeekly = getWeeklyData(albumsData?.findAllLikeAlbumsGlobal || [], album => 
    userAlbumIds.includes(album.albumId)
  )

  // Получение количества песен с false статусом
  const falseStatusSongs = (songsData?.songs || []).filter(song => 
    userSongIds.includes(song.id) && song.statusSong === false
  ).length

  // Формирование данных для графика
  const chartData = downloadsWeekly.map((day, i) => ({
    name: day.date,
    Скачивания: downloadsWeekly[i]?.count || 0,
    Лайки: likesWeekly[i]?.count || 0,
    Дизлайки: dislikesWeekly[i]?.count || 0,
    Альбомы: albumsWeekly[i]?.count || 0,
    Песни: falseStatusSongs
  }))

  // Проверка загрузки данных
  const isLoading = !likesData || !dislikesData || !downloadsData || !albumsData || !songsData

  // Возвращаемые значения хука
  return {
    chartData, // Данные для графика
    isLoading, // Флаг загрузки
    stats: { // Общая статистика
      downloads: downloadsWeekly.reduce((sum, day) => sum + day.count, 0), // Общее количество скачиваний
      likes: likesWeekly.reduce((sum, day) => sum + day.count, 0), // Общее количество лайков
      dislikes: dislikesWeekly.reduce((sum, day) => sum + day.count, 0), // Общее количество дизлайков
      albums: albumsWeekly.reduce((sum, day) => sum + day.count, 0), // Общее количество лайков альбомов
      songs: falseStatusSongs // Количество песен с false статусом
    }
  }
}