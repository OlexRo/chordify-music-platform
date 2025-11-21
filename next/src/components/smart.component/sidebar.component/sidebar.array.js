'use client'

// Hooks и компоненты из react
import { useMemo } from 'react'
// Иконки для веб-приложения
import { MagnifyingGlassIcon, SignalIcon, UserGroupIcon } from '@heroicons/react/16/solid'
import { HiOutlineFolderDownload } from "react-icons/hi"
import { HiOutlineSquares2X2 } from "react-icons/hi2"
import { TbFolderPlus } from "react-icons/tb"

// Массив для ссылок в Sidebar
export const SIDEBAR_ARRAY = (pathname) => {
  return useMemo(() => [
    { id: 1, icon: SignalIcon, title: 'Главная', link: '/' },
    { id: 2, icon: MagnifyingGlassIcon, title: 'Поиск', link: '/pages/search.page' },
    // { id: 3, icon: BiBell, title: 'Уведомления', link: '/pages/notification' },
    // { id: 4, icon: CiYoutube, title: 'Подписки', link: '/pages/subscription' },
    { id: 6, icon: UserGroupIcon, title: 'Певцы', link: '/pages/singer.page' },
    { id: 7, icon: HiOutlineSquares2X2 , title: 'Жанры', link: '/pages/genre.page' },
    { id: 8, icon: TbFolderPlus, title: 'Плейлисты', link: '/pages/playlist.page' },
    { id: 9, icon: HiOutlineFolderDownload , title: 'Мои файлы', link: '/pages/collection.page' },
  ].map(item => ({
    ...item,
    isActive: item.link === pathname,
  })), [pathname])
}