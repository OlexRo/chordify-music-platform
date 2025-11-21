'use client'
// Hooks и компоненты из react
import { useMemo } from 'react'
// Иконки для веб-приложения
import { MagnifyingGlassIcon, SignalIcon, UserGroupIcon } from '@heroicons/react/16/solid'
import { HiOutlineFolderDownload } from "react-icons/hi"
import { TbFolderPlus } from "react-icons/tb"

// Массив для ссылок в адаптированномSidebar
export const SIDEBAR_ADAPTED_ARRAY = (pathname) => {
  return useMemo(() => [
    { id: 3, icon: TbFolderPlus, title: 'Плейлисты', link: '/pages/playlist.page' },
    { id: 2, icon: MagnifyingGlassIcon, title:  'Поиск', link: '/pages/search.page' },
    { id: 1, icon: SignalIcon, title: 'Главная', link: '/' },
    { id: 4, icon: UserGroupIcon, title: 'Певцы', link: '/pages/singer.page' },
    { id: 5, icon: HiOutlineFolderDownload, title: 'Мои файлы', link: '/pages/collection.page' }
  ].map(item => ({
    ...item,
    isActive: item.link === pathname,
  })), [pathname])
}