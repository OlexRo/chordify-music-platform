'use client'

import ContainerSectionComponent from '@/components/container.component/container.section.component/container.section.component'
import SongComponent from '@/components/object.component/song.object/song.component'
import DropdownMenu from '@/components/ui.component/ui.dropdown.menu.component/ui.dropdown.menu.component'
import { GET_ALL_ALBUM } from '@/graphql/graphql.queries/album.query'
import { GET_ALL_GENRES } from '@/graphql/graphql.queries/genre.query'
import { GET_ALL_SINGER } from '@/graphql/graphql.queries/singer.query'
import { GET_ALL_SONGS } from '@/graphql/graphql.queries/song.query'
import { useQuery } from '@apollo/client'
import { memo, useState } from 'react'
import { VscSettings } from "react-icons/vsc"
import SectionComponent from '../../../../components/container.component/section.component/section.component'
import AlbumComponent from '../../../../components/object.component/album.object/album.component'
import NewGenreComponent from '../../../../components/object.component/genre.object/newGenre.component/newGenre.component'
import SingerComponent from '../../../../components/object.component/singer.object/singer.component/singer.component'
import SearchInputComponent from '../../../../components/ui.component/ui.input.search.component/ui.input.search.component'
import styles from './search.module.scss'

const Search = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortType, setSortType] = useState('default')

  const { data: songsData, loading: songsLoading, error: songsError } = useQuery(GET_ALL_SONGS)
  const { data: albumsData, loading: albumsLoading, error: albumsError } = useQuery(GET_ALL_ALBUM)
  const { data: singersData, loading: singerLoading, error: singerError } = useQuery(GET_ALL_SINGER)
  const { data: genresData, loading: genreLoading, error: genreError } = useQuery(GET_ALL_GENRES)

  // Опции для меню сортировки
  const sortOptions = [
    { label: 'По умолчанию', value: 'default' },
    { label: 'По названию', value: 'title' },
    { label: 'По исполнителю', value: 'singer' },
    { label: 'По дате', value: 'date' }
  ]

  // Функция сортировки песен
  const sortSongs = (songs) => {
    if (!songs) return []
    const sortedSongs = [...songs]
    switch (sortType) {
      case 'title':
        return sortedSongs.sort((a, b) => a.titleSong.localeCompare(b.titleSong))
      case 'singer':
        return sortedSongs.sort((a, b) => {
          const singerA = a?.Singer?.nickName || a?.Singer?.group || ''
          const singerB = b?.Singer?.nickName || b?.Singer?.group || ''
          return singerA.localeCompare(singerB)
        })
      case 'date':
        return sortedSongs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      default:
        return songs
    }
  }

  // Фильтрация и сортировка песен
  const filteredSongs = searchQuery
    ? songsData?.songs.filter(song => 
        song.titleSong.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : songsData?.songs.slice(0, 5)

  const sortedAndFilteredSongs = sortSongs(filteredSongs)

  // Фильтрация альбомов
  const filteredAlbums = searchQuery
    ? albumsData?.albums.filter(album => 
        album.titleAlbum.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : albumsData?.albums.slice(0, 5)

  // Фильтрация певцов
  const filteredSingers = searchQuery
    ? singersData?.singers.filter(singer => 
        singer.singerName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : singersData?.singers.slice(0, 5)

  // Фильтрация жанров
  const filteredGenres = searchQuery
    ? genresData?.genres.filter(genre => 
        genre.titleGenre.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : genresData?.genres.slice(0, 4)

  return (
    <SectionComponent flag={false}>
      <SearchInputComponent 
        value={searchQuery} 
        onChange={setSearchQuery} 
        placeholder='Поиск...' 
      />

      {/* Отображение песен с сортировкой */}
      <ContainerSectionComponent
        title={searchQuery ? 'Результаты поиска песен' : 'Популярные песни'}
        showArrow={false}
        className={styles.songsContainer}
        classNameChildren={styles.songsChildren}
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
        : sortedAndFilteredSongs?.length > 0 ? (
          <div className={styles.songsWrapper}>
            {[0, 3].map((start, index) => (
              <div
                key={index}
                className={`${styles.songColumn} ${index > 0 ? styles.songColumnRight : styles.songColumnLeft}`}
              >
                {sortedAndFilteredSongs.slice(start, start + 3).map((song, songIndex) => (
                  <SongComponent
                    index={`${(start + songIndex + 1).toString().padStart(2, '0')}`}
                    key={song.id}
                    song={song}
                    playlist={sortedAndFilteredSongs}
                    image={song.photoPath}
                    filePath={`${process.env.NEXT_PUBLIC_BACKEND_URL}/upload/${song.songPath}`}
                    title={song.titleSong}
                    singer={song.Singer.nickName || song.Singer.group}
                    singerId={song.Singer.id}
                    isMat={true}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : (<p>{searchQuery ? 'Песни не найдены...' : 'Нет популярных песен'}</p>)}
      </ContainerSectionComponent>

      {/* Остальные секции остаются без изменений */}
      <ContainerSectionComponent
        title={searchQuery ? 'Результаты поиска альбомов' : 'Популярные альбомы'}
        link={!searchQuery ? '/page/albums' : undefined}
        showArrow={!searchQuery}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {albumsLoading ? (<p>Загрузка альбомов...</p>) 
        : albumsError ? (<p>Ошибка загрузки альбомов: {albumsError.message}</p>) 
        : filteredAlbums?.length > 0 ? (
          <div className={styles.albumsWrapper}>
            {filteredAlbums.map(album => (
              <AlbumComponent
                key={album.id}
                photoPath={album.photoPath}
                title={album.titleAlbum}
                singer={album.Singer.nickName}
                albumId={album.id}
                statusAlbum={album.statusAlbum}
                date={album.releaseDate}
              />
            ))}
          </div>
        ) : (<p>{searchQuery ? 'Альбомы не найдены...' : 'Нет популярных альбомов'}</p>)}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title={searchQuery ? 'Результаты поиска певцов' : 'Популярные певцы'}
        link={!searchQuery ? '/pages/singer.page' : undefined}
        showArrow={!searchQuery}
        className={styles.albumsContainer}
        classNameChildren={styles.albumsChildren}
      >
        {singerLoading ? (<p>Загрузка певцов...</p>) 
        : singerError ? (<p>Ошибка загрузки певцов: {singerError.message}</p>) 
        : filteredSingers?.length > 0 ? (
          <div className={styles.singersWrapper}>
            {filteredSingers.map(singer => (
              <SingerComponent
                key={singer.id}
                singerName={singer.nickName}
                subscribers={singer.subscribers}
                photoPath={singer.photoPath}
                singerId={singer.id}
              />
            ))}
          </div>
        ) : (<p>{searchQuery ? 'Певцы не найдены...' : 'Нет популярных певцов'}</p>)}
      </ContainerSectionComponent>

      <ContainerSectionComponent
        title={searchQuery ? 'Результаты поиска жанров' : 'Категории, которые ты оценишь'}
        showArrow={!searchQuery}
        link={!searchQuery ? '/pages/genre.page' : undefined}
        className={styles.genreNewsContainer}
      >
        {genreLoading ? (<p>Загрузка жанров...</p>) 
        : genreError ? (<p>Ошибка загрузки жанров: {genreError.message}</p>) 
        : filteredGenres?.length > 0 ? (
          <div className={styles.genreGrid}>
            {filteredGenres.map(genre => (
              <NewGenreComponent
                key={genre.id}
                photoPath={genre.photoPath}
                title={genre.titleGenre}
                genreId={genre.id}
                numberSong={genre.Song?.length || 0}
              />
            ))}
          </div>
        ) : (<p>{searchQuery ? 'Жанры не найдены...' : 'Нет популярных жанров'}</p>)}
      </ContainerSectionComponent>
    </SectionComponent>
  )
}

export default memo(Search)