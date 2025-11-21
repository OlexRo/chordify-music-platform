'use client'

// Hooks и компоненты из react
import { memo, useMemo, useState } from 'react'
// GraphQL-запросы для оцененных песен
import { GET_ALL_LIKE_SONGS } from '@/graphql/graphql.queries/song.query'
// Hook-zustand для работы с глобальным состоянием авторизированного пользователя
import useAuthStore from '@/store/useAuthStore'
// Работа с GraphQL
import { useQuery } from '@apollo/client'
// Библиотека для работы с cookies
import Cookies from 'js-cookie'
// Компонент ContainerSectionComponent
import ContainerSectionComponent from '../../../../components/container.component/container.section.component/container.section.component'
// Компонент SectionComponent
import SectionComponent from '../../../../components/container.component/section.component/section.component'
// Компонент SongComponent
import SongComponent from '../../../../components/object.component/song.object/song.component'
// Компоненты UI
import DropdownMenu from '@/components/ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
import SearchInputComponent from '@/components/ui.component/ui.input.search.component/ui.input.search.component'
import { VscSettings } from "react-icons/vsc"

// Style-модуль для изолированных стилей
import styles from './song.user.module.scss'

// Страница оцененные песни пользователя
const SongUser = () => {
  // Получаем текущего пользователя из Zustand-хранилища
  const { user } = useAuthStore()

  // Состояние для поиска
  const [searchQuery, setSearchQuery] = useState('')
  // Состояние для сортировки
  const [sortType, setSortType] = useState('default')

  // Извлекаем ID пользователя
  const userId = user?.id

  // Опции для меню сортировки
  const sortOptions = [
    { label: 'По умолчанию', value: 'default' },
    { label: 'По названию', value: 'title' },
    { label: 'По исполнителю', value: 'singer' },
    { label: 'По дате добавления', value: 'date' }
  ]

  // Вывод оцененных песен из GET_ALL_LIKE_SONGS
  const { data: songsData, loading: songsLoading, error: songsError } = useQuery(GET_ALL_LIKE_SONGS, {
    variables: { userId: Number(userId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !userId,
  })

  // Функция для сортировки песен
  const sortSongs = (songs) => {
    if (!songs) return []
    const sortedSongs = [...songs]
    switch (sortType) {
      case 'title':
        return sortedSongs.sort((a, b) => 
          a.Song.titleSong.localeCompare(b.Song.titleSong)
        )
      case 'singer':
        return sortedSongs.sort((a, b) => {
          const singerA = a.Song.Singer?.nickName || a.Song.Singer?.group || ''
          const singerB = b.Song.Singer?.nickName || b.Song.Singer?.group || ''
          return singerA.localeCompare(singerB)
        })
      case 'date':
        return sortedSongs.sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt))
      default:
        return songs
    }
  }

  // Фильтрация и сортировка песен
  const filteredSongs = useMemo(() => {
    if (!songsData?.findAllLikeSongs) return []
    
    const filtered = songsData.findAllLikeSongs.filter((likeSong) => 
      likeSong.Song.titleSong.toLowerCase().includes(searchQuery.toLowerCase()) ||
      likeSong.Song.Singer.nickName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      likeSong.Song.Singer.group?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    
    return sortSongs(filtered)
  }, [songsData, searchQuery, sortType])

  const handleSearchChange = (value) => {
    setSearchQuery(value)
  }

  // Вывод если пользователь не авторизован
  if (!user) return (
    <SectionComponent flag={false}>
      Необходимо авторизоваться
    </SectionComponent>
  )

  return (
    <SectionComponent flag={false}>
      {/* Блок поиска и сортировки */}
      <div className={styles.headerContainer}>
        <SearchInputComponent
          placeholder='Поиск по любимым песням...'
          value={searchQuery}
          onChange={handleSearchChange}
        />
      </div>

      <ContainerSectionComponent
        title='Любимые песни'
        showArrow={false}
        className='w-full mt-[25px] flex-col'
        classNameChildren='flex-col'
        childrenContent={
          <div className={styles.counterButton}>
            <DropdownMenu
              icon={VscSettings}
              items={sortOptions.map(option => ({
                label: option.label,
                onClick: () => setSortType(option.value)
              }))}
            />
          </div>
        }
      >
        {songsLoading ? (<p>Загрузка песен...</p>) 
        : songsError ? (<p>Ошибка загрузки песен: {songsError.message}</p>) 
        : filteredSongs.length > 0 ? (
          <div>
            {filteredSongs.map((likeSong, index) => (
              <div key={likeSong.Song.id} className='mb-[20px]'>
                <SongComponent
                  index={`${(index + 1).toString().padStart(2, '0')}`}
                  song={likeSong.Song}
                  playlist={filteredSongs.map((ls) => ls.Song)}
                  image={likeSong.Song.photoPath}
                  filePath={`http://localhost:5000/upload/${likeSong.Song.songPath}`}
                  title={likeSong.Song.titleSong}
                  singer={likeSong.Song.Singer.nickName || likeSong.Song.Singer.group}
                  singerId={likeSong.Song.Singer.id}
                  isMat={true}
                  hideFavorite={true}
                />
              </div>
            ))}
          </div>
        ) : (
          <p>
            {searchQuery 
              ? 'Песни по вашему запросу не найдены...' 
              : 'Песни не найдены...'
            }
          </p>
        )}
      </ContainerSectionComponent>
    </SectionComponent>
  )
}

export default memo(SongUser)