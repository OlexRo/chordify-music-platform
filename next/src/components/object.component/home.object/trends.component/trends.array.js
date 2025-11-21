'use client'

// Hooks и компоненты из react
import { useMemo } from 'react'
// Иконки для веб-приложения
import { ChartBarIcon, ClockIcon, FolderIcon, MinusIcon } from '@heroicons/react/16/solid'
// Самодельная функция для склонения слова песня
import { formatSongCount } from '../../../../common/utils/formatSongCount.util/formatSongCount'

// Массив для ссылок в TrendsComponent
export const TRENDS_ARRAY = (likedSongsCount = 0, popularAlbumName, popularAlbumId) => {
  return useMemo(() => [
    { id: 1, icon: MinusIcon, title: 'Мои песни', titleContent: formatSongCount(likedSongsCount), link: '/pages/song.user.page' },
    { 
      id: 2, 
      icon: ChartBarIcon, 
      title: popularAlbumName, 
      titleContent: 'Самый популярный альбом — ваш выбор!', 
      link: popularAlbumId ? `/pages/album.page/${popularAlbumId}` : ''
    },
    { id: 3, icon: ClockIcon, title: 'История', titleContent: 'Моя музыкальная жизнь в одном плейлисте', link: '/pages/history.page' },
    { id: 4, icon: FolderIcon, title: 'Любимые треки в одном месте', titleContent: 'Ваши плейлисты — ваша история', link: '/pages/myPlaylist.page' }
  ], [likedSongsCount, popularAlbumName, popularAlbumId])
}