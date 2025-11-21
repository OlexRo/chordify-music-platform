'use client'

import ContainerSectionComponent from '@/components/container.component/container.section.component/container.section.component'
import SectionComponent from '@/components/container.component/section.component/section.component'
import ModalComponent from '@/components/modal.component/modal.component/modal.component'
import CreatePlaylistSongsForm from '@/components/object.component/playlist.object/playlist.form.component/create.playlistSongs.form.component/create.playlistSongs.form.component'
import SongComponent from '@/components/object.component/song.object/song.component'
import SearchInputComponent from '@/components/ui.component/ui.input.search.component/ui.input.search.component'
import { GET_ID_PLAYLISTS } from '@/graphql/graphql.queries/playlist.query'
import { useMutation, useQuery } from '@apollo/client'
import Cookies from 'js-cookie'
import { useParams } from 'next/navigation'
import { memo, useState } from 'react'
import ButtonComponent from '../../../../../components/ui.component/ui.button.component/ui.button.component'
import { DELETE_SONG_IN_PLAYLIST } from '../../../../../graphql/graphql.mutations/playlist.mutation'
import styles from './playlist.page.module.scss'

const PlaylistPage = () => {
  const params = useParams()
  const playlistId = params.id
  const [searchQuery, setSearchQuery] = useState('')

  // Запрос на получение данных плейлиста
  const {
    loading: playlistLoading,
    error: playlistError,
    data: playlistData,
    refetch: refetchPlaylist
  } = useQuery(GET_ID_PLAYLISTS, {
    variables: { playlistId: Number(playlistId) },
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  // Мутация для удаления песни из плейлиста
  const [deleteSongFromPlaylist] = useMutation(DELETE_SONG_IN_PLAYLIST, {
    context: { headers: { Authorization: `Bearer ${Cookies.get('accessToken')}` } }
  })

  // Состояние управления модальным окном
  const [isOpenCreatePlaylist, setIsOpenCreatePlaylist] = useState(false)

  const handleDeleteSong = async (songId) => {
    try {
      await deleteSongFromPlaylist({
        variables: {
          songId: Number(songId),
          playlistId: Number(playlistId)
        }
      })
      refetchPlaylist()
    } catch (error) {
      console.error('Ошибка при удалении песни:', error)
    }
  }
  
  // Управление модальным окном
  const closeModalCreatePlaylist = () => setIsOpenCreatePlaylist(false)
  const openModalCreatePlaylist = () => setIsOpenCreatePlaylist(true)

  // Получение данных плейлиста и песен
  const playlist = playlistData?.findPlaylist
  const playlistSongs = playlist?.PlaylistSong || []

  // Фильтрация песен по поисковому запросу
  const filteredSongs = searchQuery
    ? playlistSongs.filter(playlistSong => 
        playlistSong.Song.titleSong.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : playlistSongs

    console.log(playlistSongs)

  return (
    <SectionComponent flag={false}>
      <div className={styles.headerContainer}>
        <SearchInputComponent 
          value={searchQuery} 
          onChange={setSearchQuery} 
          placeholder='Поиск в плейлисте...' 
        />
        <ButtonComponent onClick={openModalCreatePlaylist}>
          Добавить
        </ButtonComponent>
      </div>

      <ModalComponent
        isOpen={isOpenCreatePlaylist}
        onClose={closeModalCreatePlaylist}
      >
        <CreatePlaylistSongsForm
          playlistId={playlistId}
          onClose={closeModalCreatePlaylist}
        />
      </ModalComponent>

      <ContainerSectionComponent
        title={`Плейлист: ${playlist?.titlePlaylist || 'Без названия'}`}
        showArrow={false}
        className={styles.genreNewsContainer}
      >
        {playlistLoading ? (
          <p>Загрузка плейлиста...</p>
        ) : playlistError ? (
          <p>Ошибка загрузки: {playlistError.message}</p>
        ) : filteredSongs.length > 0 ? (
          <div className={styles.songsGrid}>
            {filteredSongs.map((playlistSong, index) => (
              <div key={playlistSong.id} className={styles.songContainer}>
                <SongComponent
                  index={`${(index + 1).toString().padStart(2, '0')}`}
                  song={playlistSong.Song}
                  playlist={filteredSongs.map(ps => ps.Song)}
                  image={playlistSong.Song.photoPath}
                  filePath={`http://localhost:5000/upload/${playlistSong.Song.songPath}`}
                  title={playlistSong.Song.titleSong}
                  singer={playlistSong.Song?.Singer?.nickName || playlistSong.Song?.Singer?.group}
                  singerId={playlistSong.Song?.Singer?.id}
                  isMat={playlistSong.Song.isMat}
                  children={
                    <button
                      onClick={() => handleDeleteSong(playlistSong.Song.id)}
                      className={styles.deleteButton}
                    >
                      Удалить из плейлиста
                    </button>
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          <p>{searchQuery ? 'Песни не найдены...' : 'В плейлисте нет песен...'}</p>
        )}
      </ContainerSectionComponent>
    </SectionComponent>
  )
}

export default memo(PlaylistPage)