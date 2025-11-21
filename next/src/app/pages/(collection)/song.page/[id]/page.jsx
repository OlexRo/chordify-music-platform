'use client'

import ContainerSectionComponent from '@/components/container.component/container.section.component/container.section.component'
import SongComponent from '@/components/object.component/song.object/song.component'
import { GET_SINGER_BY_ID } from '@/graphql/graphql.queries/singer.query'
import { useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useParams } from 'next/navigation'
import { memo, useState } from 'react'
import { VscSettings } from "react-icons/vsc"
import SectionComponent from '../../../../../components/container.component/section.component/section.component'
import DropdownMenu from '../../../../../components/ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
import styles from './song.page.module.scss'

const SongPage = () => {
  const [sortType, setSortType] = useState('default')
  const params = useParams()
  const singerId = params.id

  // Опции для меню сортировки
  const sortOptions = [
    { label: 'По умолчанию', value: 'default' },
    { label: 'По названию', value: 'title' },
    { label: 'По дате', value: 'date' }
  ]

  // Функция сортировки песен
  const sortSongs = (songs) => {
    if (!songs) return []
    const sortedSongs = [...songs]
    switch (sortType) {
      case 'title':
        return sortedSongs.sort((a, b) => a.titleSong.localeCompare(b.titleSong))
      case 'popularity':
        return sortedSongs.sort((a, b) => (b.Like?.length || 0) - (a.Like?.length || 0))
      case 'date':
        return sortedSongs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      default:
        return songs
    }
  }

  // Запрос данных исполнителя по его id
  const { loading, error, data } = useQuery(GET_SINGER_BY_ID, {
    variables: { singerId: Number(singerId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } },
    skip: !singerId,
  })

  // Сортируем песни исполнителя
  const sortedSongs = data?.singer?.Song ? sortSongs(data.singer.Song) : []

  if (loading) return <p>Загрузка...</p>
  if (error) return <p>Ошибка: {error.message}</p>
  if (!data?.singer) return <p>Исполнитель не найден</p>

  return(
    <SectionComponent flag={false}>
      <ContainerSectionComponent 
        title={`Все песни ${data.singer.nickName}`}
        showArrow={false}
        classNameChildren={styles.songChildren}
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
        {loading ? (<p>Загрузка песен...</p>)
          : error ? (<p>Ошибка загрузки песен: {error.message}</p>)
            : sortedSongs?.length > 0 ? (
              <div className={styles.songsGrid}>
                {sortedSongs.map((song, index) => (
                  <SongComponent
                    key={Number(song.id)}
                    index={`${(index + 1).toString().padStart(2, '0')}`}
                    song={song}
                    playlist={sortedSongs}
                    image={song.photoPath}
                    filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                    title={song.titleSong}
                    singer={data.singer.nickName || data.singer.singerName}
                    isMat={song.isMat}
                  />
                ))}
              </div>
            ) : (<p>Песни не найдены...</p>)}
      </ContainerSectionComponent>
    </SectionComponent>
  )
}

export default memo(SongPage)